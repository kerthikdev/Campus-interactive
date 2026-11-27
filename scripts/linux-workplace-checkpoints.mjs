import {
  all, at, state, includes, observe, absent, file, gone, goal, home, write, fstabGoal, fsEntry, mounted,
  DISK_FIXTURES, FS_RAW, OUTAGE_FIXTURES, PENDING_APT,
  workplacePractice, workplaceFixtures, unit, pkg, identity, distro, bash,
} from './linux-workplace-practice.mjs';

const checkpoints = [];
const add = (section, step, title, briefing, why, goals, fixtures = {}, mistake = 'cd /no-such-directory') =>
  checkpoints.push({ id: 'checkpoint-' + section, section, step, title, brief: 'Checkpoint · ' + briefing, kind: 'checkpoint',
    track: 'checkpoint', level: 'Intermediate', why, goals, fixtures, mistake });
const ticket = (id) => workplacePractice.find(item => item.id === 'work-' + id).goals;
const report = (name, text) => goal('Save ' + name + ' with the handoff note.', 'Create a short text file containing the requested summary.',
  write(home + '/' + name, text), file(home + '/' + name, { content: text + '\n' }));
const inspect = (text, nudge, command, tools, ...contains) => goal(text, nudge, command, observe(tools, ...contains));

add('basics', 6, 'Checkpoint · Document this Linux machine', 'Hand off the current virtual host to another operator.',
  'The hostname, account, kernel, distribution and shell are separate parts of the handoff.',
  [identity(), distro(), bash(),
    inspect('Verify the machine name.', 'Inspect the local hostname field.', 'hostname', 'hostname uname', 'web01'),
    report('host-note.txt', 'web01 · Ubuntu 24.04 · alex · bash')], {}, 'uname --release');

add('commands', 7, 'Checkpoint · Prepare a release handoff', 'Find a release, extract the approved line and separate errors from results.',
  'Capture normal output and errors independently. Check command results before sharing the handoff.',
  [goal('Enter the current release worktree.', 'Use the full worktree path.', 'cd /srv/releases/current', state('cwd', '/srv/releases/current')),
    goal('Save only the approved line.', 'Quote the input filename as one operand.', 'grep APPROVED "release notes.txt" > /home/alex/approved.txt',
      file(home + '/approved.txt', { content: 'APPROVED build-42\n' })),
    goal('Save the missing-path error to a separate file.', 'Redirect the diagnostic stream.', 'ls missing.release 2> /home/alex/deploy.err',
      file(home + '/deploy.err', {}, 'missing.release')),
    inspect('Read the recursive option before using it.', 'Find the flag in quick help or the manual.', 'ls --help', 'ls man', '--recursive'),
    inspect('Capture a command status after a known failure.', 'Use the status variable before running anything else.',
      'false; echo $?', 'echo', '1')],
  { files: { '/srv/releases/current/release notes.txt': ['PENDING build-40\nAPPROVED build-42\n', 'root'] } }, 'cat release notes.txt');

add('files', 8, 'Checkpoint · Stage and clean a release tree', 'Build a release without changing its source or live data.',
  'File state records the exact deliverable. Confirm the old scratch artifact is gone while the original is retained.',
  [...ticket('files-assemble-release'),
    goal('Create a release pointer to the new configuration.', 'Use a symbolic rather than a hard link for the release path.',
      'ln -s release/config current', file(home + '/current', { type: 'link', targetPath: home + '/release/config' })),
    goal('Remove the temporary artifact.', 'Remove the exact scratch filename from staging.', 'rm scratch.log', gone(home + '/scratch.log')),
    goal('Archive the staged release tree.', 'Store the archive outside the tree and include the release directory.',
      'tar -czf release.tar.gz release', { kind: 'state', path: ['archives', home + '/release.tar.gz', 'release'], present: true })],
  { files: { [home + '/scratch.log']: 'obsolete\n' } }, 'ln release/config current');

add('users', 7, 'Checkpoint · Prepare access for a service and its owner', 'Provision a developer and a least-privilege application identity.',
  'Human accounts, service accounts, password aging and interactive shells are independent settings.',
  [...ticket('users-onboard-priya'), ...ticket('users-aging-policy'),
    goal('Create appsvc with a nologin shell.', 'Use a system account with a deliberate noninteractive shell.',
      'sudo useradd -r -s /usr/sbin/nologin -d /opt/myapp appsvc', all(state('accounts.appsvc.shell', '/usr/sbin/nologin'), state('accounts.appsvc.home', '/opt/myapp'))),
    goal('Create a private app directory owned by appsvc.', 'Prepare the directory and transfer ownership to the service identity.',
      ['sudo mkdir -p /opt/myapp', 'sudo chown appsvc:appsvc /opt/myapp', 'sudo chmod 750 /opt/myapp'],
      file('/opt/myapp', { owner: 'appsvc', mode: 'rwxr-x---' }))],
  { groups: workplaceFixtures.groupFixture.groups }, 'sudo usermod -aG dev priya');

add('groups', 7, 'Checkpoint · Provision a collaborative project', 'Grant the authorized teams a shared location and record their membership.',
  'A group’s membership, a directory’s owning group and setgid inheritance solve separate parts of shared access.',
  [goal('Create dev with GID 2300.', 'Create a local group with the assigned numeric ID.', 'sudo groupadd -g 2300 dev', state('groups.dev', 2300)),
    goal('Create and add Priya to dev.', 'Create the account before appending a group.', ['sudo useradd -m priya', 'sudo usermod -aG dev priya'], includes('accounts.priya.groups', 'dev')),
    ...ticket('groups-team-workspace'),
    goal('Create a group-owned marker as Priya.', 'Write as the authorized account and verify inherited group ownership.',
      'sudo -u priya touch /srv/projects/ready.txt', file('/srv/projects/ready.txt', { owner: 'priya', group: 'dev' })),
    ...ticket('groups-audit-team')], {}, 'sudo groupdel dev');

add('permissions', 7, 'Checkpoint · Repair a deployment’s permissions', 'Restore private access and keep a shared drop directory usable.',
  'Choose permissions for each resource instead of applying one broad mode to the whole tree.',
  [...ticket('permissions-deploy-script'), ...ticket('permissions-private-key'), ...ticket('permissions-sticky-drop'),
    goal('Create a new owner-only file with a restrictive mask.', 'Limit new files before creating the handoff file.',
      ['umask 077', 'touch private-handoff'], all(state('umask', 0o077), file(home + '/private-handoff', { mode: 'rw-------' }))),
    inspect('Read the setuid flag on the fixture binary.', 'Use a file-mode readout to verify the owner execute position.',
      'stat -c "%A" /usr/bin/passwd', 'stat ls', 'rws')],
  { files: { ...workplacePractice.find(item => item.id === 'work-permissions-private-key').fixtures.files,
    [home + '/deploy.sh']: '#!/bin/bash\necho deploy ready\n', '/usr/bin/passwd': ['', 'root', 'rwsr-xr-x'] } }, './deploy.sh');

add('processes', 7, 'Checkpoint · Handle process pressure', 'Record the busy worker, reduce load and identify a zombie before handoff.',
  'Use PID evidence to choose a target. A zombie is already exited and cannot be cleared by sending it another signal.',
  [inspect('Identify PID 3120 in a CPU-ranked snapshot.', 'Sort by CPU and identify the process name.', 'ps aux --sort=-%cpu', 'ps top', '3120', 'python'),
    goal('Run down the worker’s priority and record its new NI.', 'Change the live process before documenting its new priority.',
      ['renice -n 10 -p 3120', 'ps -p 3120 -o pid,ni > worker-ni.txt'], file(home + '/worker-ni.txt', {}, '3120', '10')),
    goal('Stop the Python worker gracefully.', 'Use TERM and confirm the target no longer exists.', 'kill -TERM 3120', absent(['processes', '3120'])),
    inspect('Identify the exited but unreaped job.', 'Check the state column rather than treating all listed tasks as running.',
      'ps -p 3891 -o pid,stat,comm', 'ps', '3891', 'Z'),
    goal('Run a timed job in the background.', 'Ask the shell to run a new timed job without holding the prompt.',
      'sleep 300 &', at(['processes', '3892', 'name'], 'sleep 300'))], workplaceFixtures.worker, 'kill 9999');

add('services', 7, 'Checkpoint · Recover and hand off nginx', 'Diagnose nginx, restore HTTP and demonstrate a validated reload.',
  'Status tells you whether a unit runs. Journal evidence explains failures, and a real HTTP request confirms recovery.',
  [inspect('Read the conflict from the service journal.', 'Read the recent entries for nginx.', 'sudo journalctl -u nginx -n 4', 'journalctl', 'Address already in use'),
    goal('Stop the test listener.', 'Stop the confirmed port owner and preserve other services.',
      'sudo systemctl stop test-web', unit('test-web', 'active', false)),
    ...ticket('services-enable-web'),
    inspect('Validate nginx and reload it without a full restart.', 'Check the configuration before requesting a reload.',
      'sudo nginx -t && sudo systemctl reload nginx', 'nginx', 'test is successful'),
    goal('Save a successful HTTP response header.', 'Verify localhost through the restored service.',
      'curl -I http://localhost > http-check.txt', file(home + '/http-check.txt', {}, '200 OK'))], OUTAGE_FIXTURES, 'sudo systemctl start nginx');

add('packages', 6, 'Checkpoint · Install and patch a tool baseline', 'Refresh, protect a held package, upgrade others, then install and document the approved tools.',
  'Repository metadata, held selections and the installed package inventory are separate records.',
  [goal('Refresh the package lists.', 'Refresh before choosing an install version.', 'sudo apt update', state('packageIndex', true)),
    goal('Hold curl at the original version.', 'Set a hold without changing the installed package.',
      'sudo apt-mark hold curl', all({ kind: 'state', path: ['packageHolds', 'curl'], present: true }, state('packages.curl', '8.5.0-2ubuntu10'))),
    goal('Install Git and tree.', 'Install the approved package names together.', 'sudo apt install git tree', all(pkg('git'), pkg('tree'))),
    goal('Upgrade other packages and keep curl pinned.', 'Apply the ordinary upgrade path and inspect the installed records.',
      'sudo apt upgrade -y', all(state('packages.openssl', '3.0.13-0ubuntu3.4'), state('packages.curl', '8.5.0-2ubuntu10'))),
    goal('Record installed Git and tree versions.', 'Use an installed package inventory in the handoff.',
      'dpkg -l git tree > packages.txt', file(home + '/packages.txt', {}, 'git', 'tree'))], PENDING_APT, 'apt update');

add('disks', 6, 'Checkpoint · Prepare a verified data partition', 'Identify the correct disk, instantiate the GPT layout, and document the stable identifiers.',
  'Inspect the live root and spare separately. Device paths are temporary, but storage metadata can identify the target.',
  [inspect('Confirm root is on the system disk.', 'Read kernel device names and mount points.',
     'lsblk -o NAME,MOUNTPOINT /dev/sda', 'lsblk', 'sda2', '/'),
    ...ticket('disks-capacity-inventory'),
    ...ticket('disks-gpt-data-slice'),
    inspect('Read the partition table identifier.', 'Display a partition UUID even before formatting.',
      'lsblk -o NAME,PARTUUID /dev/sdb1', 'lsblk blkid', 'sdb1'),
    report('disk-handoff.txt', '/dev/sdb1 prepared; root disk untouched')], DISK_FIXTURES, 'sudo parted -s /dev/sda mklabel gpt');

add('filesystems', 12, 'Checkpoint · Verify a persistent mount', 'Prepare the spare filesystem and keep enough evidence to hand it off.',
  'Verify device identity and fstab syntax, then grade the actual mount and its stored UUID.',
  [...ticket('filesystems-persistent-data'),
    goal('Record the mounted filesystem and its type.', 'Ask the capacity tool to include type and target.',
      'df -hT /data > data-capacity.txt', file(home + '/data-capacity.txt', {}, '/dev/sdb1', 'ext4', '/data')),
    goal('Create and verify a test file on the data volume.', 'Write inside the mount after validating the attachment.',
      write('/data/verified.txt', 'Verified data volume', true), all(mounted('/data'), file('/data/verified.txt', {}, 'Verified data volume')))],
  FS_RAW, 'sudo mkfs.ext4 /dev/sda2');

export const workplaceCheckpoints = checkpoints;

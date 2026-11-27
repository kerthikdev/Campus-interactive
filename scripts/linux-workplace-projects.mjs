import {
  all, file, gone, includes, state, observe, goal, write, home, fstabCheck, mounted,
  unit, pkg, fstabGoal, DISK_FIXTURES, OUTAGE_FIXTURES,
} from './linux-workplace-practice.mjs';

const webRoot = '/var/www/html/index.html';
const nginxConfig = '/etc/nginx/nginx.conf';
const site = '<h1>LearnHub status</h1>';
const config = 'events {}\nhttp { server { listen 80; root /var/www/html; } }';
const restart = unitName => 'sudo systemctl restart ' + unitName;
const group = (name, gid) => goal('Create the ' + name + ' group (GID ' + gid + ').', 'Use a local group record with the assigned numeric ID.',
  'sudo groupadd -g ' + gid + ' ' + name, state('groups.' + name, gid));
const user = (name, shell = '/bin/bash') => goal('Create ' + name + ' with the requested home and shell.', 'Use the home and shell options when provisioning the account.',
  'sudo useradd -m -s ' + shell + ' ' + name, all(state('accounts.' + name + '.shell', shell), file('/home/' + name, { type: 'dir', owner: name })));
const access = (name, ...groups) => goal('Grant ' + name + ' ' + groups.join(' and ') + ' access.', 'Append the required supplementary group membership.',
  'sudo usermod -aG ' + groups.join(',') + ' ' + name, includes('accounts.' + name + '.groups', ...groups));
const permissions = (path, owner, groupName, mode, symbolic) => goal('Set ' + path + ' to mode ' + mode + ' and owner ' + owner + ':' + groupName + '.',
  'Create the path and apply its owner and group before the mode.',
  ['sudo mkdir -p ' + path, 'sudo chown ' + owner + ':' + groupName + ' ' + path, 'sudo chmod ' + mode + ' ' + path],
  file(path, { type: 'dir', owner, group: groupName, mode: symbolic }));

const projectRecipes = [];
export const workplaceProjects = [];
function project(id, section, step, title, summary, architecture, next, milestones, fixtures, mistake, variantFixtures) {
  const projectId = 'capstone-' + id;
  projectRecipes.push({ id: projectId, section, step, title, brief: 'Project · ' + summary, goals: milestones, fixtures,
    kind: 'capstone', track: 'project', level: 'Advanced', why: next, mistake, variantFixtures });
  workplaceProjects.push({ id: projectId, title, kind: 'capstone', level: 'Advanced', scenario: summary, architecture, next,
    deliverable: milestones.at(-1).text, requirements: milestones.map(({ text }) => text),
    stages: milestones.map(({ text }, goal) => ({ section, id: projectId, goal, title: text })) });
}

const hostSummary = 'web01 — admin: operator — team: platform — tools: git, tree';
project('onboard-server', 'basics', 6, 'Onboard a new Linux server',
  'Prepare a newly provisioned Ubuntu host for the platform team and assemble the handoff.',
  'web01 → operator account + platform group → protected SSH directory → APT baseline → disk inventory.',
  'A real team would publish the inventory in configuration management and enroll the host in patching and monitoring.',
  [
    goal('Set the virtual hostname to web01 and verify it.', 'Use the system hostname tool and read the stored value.',
      ['sudo hostnamectl set-hostname web01', 'hostname'], all(file('/etc/hostname', { content: 'web01\n' }), observe('hostname hostnamectl', 'web01'))),
    group('platform', 2300),
    user('operator'),
    access('operator', 'sudo', 'platform'),
    permissions('/home/operator/.ssh', 'operator', 'operator', '700', 'rwx------'),
    goal('Refresh packages and install Git and tree.', 'Use the local package index and install both baseline tools.',
      ['sudo apt update', 'sudo apt install git tree'], all(state('packageIndex', true), pkg('git'), pkg('tree'))),
    goal('Record both disks and their mount points.', 'Choose disk, size and mount point columns for a handoff artifact.',
      'lsblk -o NAME,SIZE,MOUNTPOINT > disk-inventory.txt', file(home + '/disk-inventory.txt', {}, 'sda2', 'sdb', '/')),
    goal('Finish with a durable inventory and least-privilege handoff.', 'Record the approved host, administrator, group and baseline tools.',
      write(home + '/handoff.txt', hostSummary),
      all(file(home + '/handoff.txt', {}, hostSummary), file('/etc/hostname', { content: 'web01\n' }), includes('accounts.operator.groups', 'sudo', 'platform'),
        file('/home/operator/.ssh', { mode: 'rwx------', owner: 'operator' }), pkg('git'), pkg('tree'), file(home + '/disk-inventory.txt', {}, 'sda2', 'sdb'))),
  ],
  { ...DISK_FIXTURES, packageManager: {}, files: { '/etc/hostname': ['template\n', 'root'] } }, 'hostnamectl set-hostname web01');

project('web-server', 'services', 7, 'Stand up a web server end to end',
  'Install nginx, serve a real file from the sandbox, recover from a bad configuration and leave a health check.',
  'APT → nginx unit → document root /var/www/html → virtual localhost HTTP check → repair and recovery.',
  'A real team would deploy through version control, run smoke tests in CI, and configure HTTPS and monitoring.',
  [
    goal('Refresh the package index and install nginx.', 'Use the Debian-family package manager.', ['sudo apt update', 'sudo apt install nginx'], pkg('nginx')),
    goal('Publish the status page with owner root and mode 644.', 'Write the HTML file under the document root, then set its mode.',
      ['sudo mkdir -p /var/www/html', write(webRoot, site, true), 'sudo chmod 644 ' + webRoot], file(webRoot, { owner: 'root', mode: 'rw-r--r--' }, site)),
    goal('Load the site configuration and enable nginx.', 'Validate nginx before activating it.',
      [write(nginxConfig, config, true), 'sudo nginx -t', 'sudo systemctl enable --now nginx'],
      all(file(nginxConfig, {}, 'root /var/www/html;'), observe('nginx', 'test is successful'), unit('nginx', 'active', true), unit('nginx', 'enabled', true))),
    goal('Verify the page through HTTP and read the nginx journal.', 'Check the response that a client receives, then check the service log.',
      ['curl -fsS http://localhost/', 'sudo journalctl -u nginx -n 5'],
      all(observe('curl', site), observe('journalctl', 'nginx'))),
    goal('Reproduce a broken configuration and collect the failure.', 'Change the virtual file, test it, and inspect the failed unit’s journal.',
      [write(nginxConfig, 'events {}\nhttp {', true), restart('nginx'), 'sudo journalctl -u nginx -n 5'],
      all(unit('nginx', 'failed', true), observe('journalctl', 'unexpected end of file'))),
    goal('Restore the valid configuration and recover nginx.', 'Fix the syntax, verify, and restart the unit.',
      [write(nginxConfig, config, true), 'sudo nginx -t', restart('nginx')],
      all(file(nginxConfig, { content: config + '\n' }), unit('nginx', 'active', true))),
    goal('Create an executable health check that returns the status page.', 'Use a Bash shebang and make the HTTP request fail on a bad status.',
      [write(home + '/healthcheck.sh', '#!/bin/bash\ncurl -fsS http://localhost/'), 'chmod 750 healthcheck.sh', './healthcheck.sh'],
      all(file(home + '/healthcheck.sh', { mode: 'rwxr-x---' }, '#!/bin/bash', 'curl'), observe('./healthcheck.sh', site),
        file(webRoot, { mode: 'rw-r--r--' }, site), unit('nginx', 'active', true), unit('nginx', 'enabled', true))),
  ],
  { packageManager: {}, systemd: { checkNginxConfig: true },
    endpoints: { localhost: { address: '127.0.0.1', unit: 'nginx.service', document: webRoot } } }, 'sudo systemctl start nginx');

const dataLayout = JSON.stringify({ source: '/dev/sdb1', target: '/data', type: 'ext4', team: 'storage' });
project('data-disk', 'filesystems', 12, 'Add and manage a data disk',
  'Provision the spare as a shared data volume with a persistent UUID mount and an offline handoff.',
  'spare sdb → GPT sdb1 → ext4 label data → UUID-based /data mount → setgid team space → offline check.',
  'A real team would monitor capacity, document backup ownership, and attach the approved storage tier to its recovery plan.',
  [
    goal('Identify the spare disk and distinguish it from the root volume.', 'Observe size and mount points before touching a device.',
      'lsblk -o NAME,SIZE,MOUNTPOINT', observe('lsblk', 'sda2', '/', 'sdb', '20G')),
    goal('Create the aligned GPT partition on the spare only.', 'Choose the empty disk and start at the aligned first MiB.',
      ['sudo parted -s /dev/sdb mklabel gpt', 'sudo parted -s /dev/sdb mkpart data 1MiB 100%'],
      all(state('blockDisks.sdb.table', 'gpt'), state('blockDisks.sdb.partitions.1.start', 2048), state('blockDisks.sda.partitions.2.mount', '/'))),
    goal('Format the partition as ext4 with label data.', 'Use the correct partition device and include the label.',
      'sudo mkfs.ext4 -L data /dev/sdb1', all(state('blockDisks.sdb.partitions.1.fs.type', 'ext4'), state('blockDisks.sdb.partitions.1.fs.label', 'data'))),
    goal('Register the UUID and mount /data using fstab.', 'Create /data, persist the file-system UUID, validate and mount.',
      ['sudo mkdir -p /data', ...fstabGoal().commands, 'sudo findmnt --verify', 'sudo mount -a'],
      all(fstabCheck, mounted('/data'), observe('findmnt', 'no errors'))),
    goal('Set up the storage team directory and handoff sample.', 'Create the group and use setgid on the shared directory.',
      ['sudo groupadd -g 2450 storage', 'sudo mkdir /data/team', 'sudo chgrp storage /data/team', 'sudo chmod 2770 /data/team'],
      file('/data/team', { group: 'storage', mode: 'rwxrws---' })),
    goal('Save both filesystem capacity and directory usage.', 'Use separate filesystem and directory reports.',
      ['df -h /data > capacity.txt', 'sudo du -sh /data/team > team-usage.txt'],
      all(file(home + '/capacity.txt', {}, '/dev/sdb1', '/data'), file(home + '/team-usage.txt', {}, '/data/team'))),
    goal('Unmount safely and verify ext4 read-only.', 'Detach first, then run the read-only checker.',
      ['sudo umount /data', 'sudo fsck -n /dev/sdb1'], all(absentMount('/data'), observe('fsck e2fsck', 'clean'))),
    goal('Submit the storage record with the fstab entry and offline result intact.', 'Document which device and team own the mount.',
      write(home + '/storage-handoff.txt', dataLayout),
      all(file(home + '/storage-handoff.txt', {}, '/dev/sdb1', 'storage'), fstabCheck,
        absentMount('/data'), file(home + '/capacity.txt', {}, '/data'), state('blockDisks.sda.partitions.2.mount', '/'))),
  ],
  { ...DISK_FIXTURES, filesystemLab: {} }, 'sudo parted -s /dev/sda mklabel gpt');
function absentMount(path) { return { kind: 'state', path: ['mounts', path], absent: true }; }

const incidentSummary = 'Storage: retired log removed; Web: conflicting listener stopped, nginx active; Access: report mode 600.';
const incidents = {
  ...DISK_FIXTURES, ...OUTAGE_FIXTURES,
  filesystemLab: { sizes: { '/var/log/service.log': 2 ** 30, '/var/log/retired.log': 46 * 2 ** 30 } },
  files: { '/var/log/retired.log': ['Closed archive log\n', 'root'], [home + '/report.txt']: ['Approved incident report\n', 'alex', '---------'] },
};
project('incident-drill', 'filesystems', 8, 'Production incident drill',
  'Handle three incidents on one virtual host. Diagnose disk capacity, a failed nginx startup and blocked report access.',
  'On-call queue → storage triage → systemd journal → permissions diagnosis → post-incident summary.',
  'A real team would assign owners to follow-up actions and check that alerts fire early enough for a safe response.',
  [
    goal('Locate the full filesystem and the largest retired log.', 'Use mount-wide capacity and a directory walk.',
      ['df -h /', 'sudo du -ah /var/log'], all(observe('df', '/dev/sda2', '100%'), observe('du', 'retired.log'))),
    goal('Remove only the retired log and record available space.', 'Preserve the live log and inspect capacity again.',
      ['sudo rm /var/log/retired.log', 'df -h /'],
      all(file('/var/log/service.log'), file('/var/log/syslog'), gone('/var/log/retired.log'), { ...observe('df', '/dev/sda2'), latest: true, excludes: ['100%'] })),
    goal('Find the nginx error in the journal.', 'Identify the failing unit’s own evidence.',
      'sudo journalctl -u nginx -n 4', observe('journalctl', 'Address already in use')),
    goal('Stop the test listener, then restore nginx.', 'Remove the confirmed conflict, test nginx and enable the service.',
      ['sudo systemctl stop test-web', 'sudo nginx -t', 'sudo systemctl enable --now nginx'],
      all(unit('test-web', 'active', false), unit('nginx', 'active', true), unit('nginx', 'enabled', true))),
    goal('Diagnose denied access to the incident report.', 'Read the actual file error before changing the mode.',
      'cat report.txt', { ...observe('cat', 'Permission denied'), code: 1 }),
    goal('Restore owner-only access to the report.', 'Give the owner only the needed read and write bits.',
      'chmod 600 report.txt', file(home + '/report.txt', { mode: 'rw-------', owner: 'alex' }, 'Approved')),
    goal('Record recovery evidence for all three incidents.', 'Include what changed and verify the live services and files.',
      write(home + '/incident-summary.txt', incidentSummary),
      all(file(home + '/incident-summary.txt', {}, incidentSummary), gone('/var/log/retired.log'), file('/var/log/service.log'),
        unit('nginx', 'active', true), file(home + '/report.txt', { mode: 'rw-------' }))),
  ], incidents, 'sudo systemctl start nginx',
  [
    incidents,
    { ...incidents, filesystemLab: { sizes: { '/var/log/service.log': 2 ** 30, '/var/log/retired.log': 47 * 2 ** 30 } },
      files: { ...incidents.files, '/var/log/retired.log': ['Closed rotated deployment log\n', 'root'],
        [home + '/report.txt']: ['Approved incident report\n', 'alex', '----w----'] } },
  ]);

const sudoFile = '/etc/sudoers.d/ops-control';
const sudoLine = 'sam ALL=(root) /usr/bin/systemctl restart nginx';
project('team-access', 'groups', 7, 'Team workspace and access control',
  'Provision three people, create two team folders and give the operator a narrow restart permission.',
  'Priya + Mei → development; Sam → operations; shared /srv folders inherit team groups; sudoers allows one action.',
  'A real team would review access with a second approver, apply it through configuration management and set an expiration for temporary rights.',
  [
    group('dev', 2300),
    group('ops', 2301),
    goal('Create Priya, Mei and Sam with individual home directories.', 'Create separate non-root accounts and validate their home directories.',
      ['sudo useradd -m -s /bin/bash priya', 'sudo useradd -m -s /bin/bash mei', 'sudo useradd -m -s /bin/bash sam'],
      all(...['priya', 'mei', 'sam'].map(name => file('/home/' + name, { owner: name, type: 'dir' })))),
    goal('Add the intended supplementary memberships.', 'Append instead of replacing memberships.',
      ['sudo usermod -aG dev priya', 'sudo usermod -aG dev mei', 'sudo usermod -aG ops sam'],
      all(includes('accounts.priya.groups', 'dev'), includes('accounts.mei.groups', 'dev'), includes('accounts.sam.groups', 'ops'))),
    goal('Create private setgid shares for dev and ops.', 'Use the same mode for each directory, assigning its own team group.',
      [...permissions('/srv/dev', 'root', 'dev', '2770', 'rwxrws---').commands, ...permissions('/srv/ops', 'root', 'ops', '2770', 'rwxrws---').commands],
      all(file('/srv/dev', { group: 'dev', mode: 'rwxrws---' }), file('/srv/ops', { group: 'ops', mode: 'rwxrws---' }))),
    goal('Give Sam only restart access and verify the policy.', 'Use an administrator-owned drop-in and a sudoers syntax check.',
      ['sudo mkdir -p /etc/sudoers.d', write(sudoFile, sudoLine, true), 'sudo chmod 440 ' + sudoFile,
        'sudo visudo -c -f ' + sudoFile, "sudo -u sam bash -c 'sudo -l'"],
      all(file(sudoFile, { owner: 'root', mode: 'r--r-----', content: sudoLine + '\n' }), observe('visudo', 'parsed OK'), observe('bash', '/usr/bin/systemctl restart nginx'))),
    goal('Confirm permitted and denied actions, then save the membership audit.', 'Test the approved command and a prohibited one as the operator, then save group records.',
      ["sudo -u sam bash -c 'sudo systemctl restart nginx'", "sudo -u sam bash -c 'sudo systemctl stop nginx'", 'getent group dev > access-audit.txt', 'getent group ops >> access-audit.txt'],
      all(file(home + '/access-audit.txt', {}, 'dev:x:2300:', 'priya', 'mei', 'ops:x:2301:', 'sam'),
        { ...observe('bash', 'not allowed'), code: 1 }, unit('nginx', 'active', true), file('/srv/dev', { group: 'dev', mode: 'rwxrws---' }),
        file('/srv/ops', { group: 'ops', mode: 'rwxrws---' }))),
  ], { restrictSudo: true, systemd: {} }, 'sudo visudo -c -f /etc/sudoers.d/ops-control');

export const workplaceCapstones = projectRecipes;

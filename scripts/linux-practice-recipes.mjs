// Course examples that need more than a single source fence to share a sandbox.
// Goal text, titles and project requirements are loaded from the React syllabus.
const users = {
  alice: { uid: 1001, group: 'alice', home: '/home/alice', shell: '/bin/bash', createHome: true, password: true },
  bob: { uid: 1002, group: 'bob', home: '/home/bob', shell: '/bin/bash', createHome: true },
};

export const labRecipes = {
  users: {
    section: 'users', step: 2, why: 'Provision accounts that have their own home directories and login shells.',
    steps: [
      ['sudo useradd -m -s /bin/bash alice', 'sudo useradd -m -s /bin/bash bob'],
      ['sudo passwd alice', 'sudo passwd bob'],
      ['id alice', 'id bob', 'ls -ld /home/alice /home/bob'],
      ['getent passwd alice', 'getent passwd bob'],
    ],
    mistake: 'getent passwd alice',
  },
  groups: {
    section: 'groups', step: 5, why: 'Use a shared group to give a team access to the same project directory.',
    fixtures: { accounts: users },
    steps: [
      ['sudo groupadd developers'],
      ['sudo usermod -aG developers alice', 'sudo usermod -aG developers bob'],
      ['sudo mkdir -p /srv/projects/webapp'],
      ['sudo chown root:developers /srv/projects/webapp', 'sudo chmod 2770 /srv/projects/webapp'],
      ['sudo -u alice id', 'sudo -u bob ls -ld /srv/projects/webapp'],
    ],
    mistake: 'groupadd developers',
  },
  passwords: {
    section: 'users', step: 5, why: 'Inspect password aging and reverse a temporary password lock on a test account.',
    fixtures: { accounts: { alice: users.alice } },
    steps: [
      ['sudo chage -m 1 -M 90 -W 14 -I 14 alice', 'sudo chage -l alice'],
      ['sudo passwd -S alice'],
      ['sudo passwd -e alice', 'sudo chage -l alice'],
      ['sudo passwd -l alice', 'sudo passwd -S alice', 'sudo passwd -u alice', 'sudo passwd -S alice'],
    ],
    mistake: 'passwd -l alice',
  },
  lab1: {
    section: 'files', step: 2, fixtures: { cwd: '/home/alex/linux-lab', files: { '/home/alex/linux-lab': null } }, why: 'Create a practice workspace and verify each file operation before removing a test file.',
    steps: [
      ['mkdir projects'],
      ['mkdir -p projects/backend/config'],
      ['touch app.log', 'echo "Hello Linux" > hello.txt', "cat > config.txt <<'EOF'\nAPP_NAME=myapp\nAPP_PORT=8000\nAPP_ENV=development\nEOF"],
      ['ls -l app.log hello.txt config.txt', 'stat config.txt', 'file config.txt'],
      ['cp hello.txt projects/backend/config/hello.txt', 'mv projects/backend/config/hello.txt projects/backend/config/notes.txt'],
      ['rm app.log', 'ls -l projects/backend/config'],
    ],
    mistake: 'mkdir projects/backend/config',
  },
  lab2: {
    section: 'files', step: 3, why: 'Compare a link to an inode with a link to a pathname.',
    steps: [
      ['echo "Production data" > original.txt'],
      ['ln original.txt hardlink.txt', 'ls -li original.txt hardlink.txt'],
      ['ln -s original.txt symlink.txt', 'readlink symlink.txt'],
      ['echo "Second line" >> original.txt', 'cat hardlink.txt symlink.txt'],
      ['rm original.txt', 'cat hardlink.txt', { command: 'cat symlink.txt', code: 1 }],
    ],
    mistake: 'ln original.txt hardlink.txt',
  },
  lab3: {
    section: 'files', step: 5, why: 'Test the difference between immutable and append-only files on a simulated ext4 filesystem.',
    fixtures: { files: { '/home/alex/audit.log': '' } },
    steps: [
      ['findmnt -T .'],
      ['touch important.conf'],
      ['lsattr important.conf'],
      ['sudo chattr +i important.conf', { command: 'rm important.conf', code: 1 }],
      ['sudo chattr -i important.conf'],
      ['sudo chattr +a audit.log', { command: 'echo "Second line" > audit.log', code: 1 }, 'echo "Second line" >> audit.log', 'sudo chattr -a audit.log'],
    ],
    mistake: 'chattr +i important.conf',
  },
  lab4: {
    section: 'files', step: 6, why: 'Identify standard filesystem locations for configuration, software and logs.',
    fixtures: { files: { '/usr': [null, 'root'], '/opt': [null, 'root'], '/proc': [null, 'root'], '/sys': [null, 'root'], '/etc/ssh/sshd_config': ['', 'root'] } },
    steps: [
      ['ls -ld /etc /var /usr /opt'],
      ['find /etc -name sshd_config'],
      ['ls /var/log'],
      ['ls -ld /proc /sys'],
      ['which python3'],
    ],
    mistake: 'ls /etc/sshd_config',
  },
  lab5: {
    section: 'files', step: 4, why: 'Switch a release symlink and verify where it points before and after the change.',
    fixtures: { cwd: '/srv/myapp', files: { '/srv/myapp': [null, 'alex'] } },
    steps: [
      ['mkdir releases'],
      ['mkdir releases/release-002 releases/release-003'],
      ['ln -s releases/release-002 current'],
      ['ln -s releases/release-003 current.next', 'mv -Tf current.next current'],
      ['readlink current', 'ln -s releases/release-002 current.next', 'mv -Tf current.next current', 'readlink current'],
    ],
    mistake: 'readlink current',
  },
  lab6: {
    section: 'files', step: 6, fixtures: { cwd: '/home/alex/linux-lab', files: { '/home/alex/linux-lab': null } }, why: 'Distinguish a dangling link from a missing destination directory.',
    steps: [
      ['ln -s original.txt symlink.txt'],
      ['readlink symlink.txt', 'ls -l symlink.txt'],
      [{ command: 'mkdir projects/backend/config', code: 1 }],
      ['mkdir -p projects/backend/config', 'ls -ld projects/backend/config'],
      ['df -h', 'df -i'],
    ],
    mistake: 'cat symlink.txt',
  },
};

const paths = ['development/frontend', 'development/backend', 'testing', 'operations', 'documentation', 'configuration', 'logs', 'backups'];
const company = (entries) => entries.map((entry) => '/opt/company/' + entry).join(' ');
const labCron = '*/10 * * * * /opt/scripts/healthcheck.sh >> /var/log/health.log 2>&1';

const companyTeams = ['developers', 'testers', 'devops', 'shared'];
const companyFiles = ['file1.txt', 'file2.txt', 'file3.txt', 'report.txt', 'notes.txt'];
const sampleEmployees = Object.fromEntries(['developer1', 'developer2', 'admin1'].map((name, i) =>
  [name, { uid: 1001 + i, group: name, home: '/home/' + name, shell: '/bin/bash', password: true, createHome: true }]));
export const workRecipes = {
  asgn_1_2: {
    section: 'users', step: 5, fixtures: { accounts: sampleEmployees }, mistake: 'cat /etc/shadow',
    goals: {
      0: ['cat /etc/passwd'], 1: ['sudo cat /etc/shadow'], 2: ['cat /etc/group'],
      3: ['sudo chage -E 2027-12-31 developer1'],
      4: ['sudo chage -m 1 -M 90 developer1', 'sudo chage -l developer1'],
      5: ['sudo passwd -l developer2', 'sudo passwd -S developer2'],
      6: ['sudo passwd -u developer2', 'sudo passwd -S developer2'],
      7: ['sudo usermod -aG sudo admin1'], 8: ['id admin1', 'sudo -u admin1 sudo -l'],
    },
  },
  asgn_2_1: {
    section: 'files', step: 2, mistake: 'mkdir company/developers',
    goals: {
      0: ['mkdir company'],
      1: ['mkdir ' + companyTeams.map((name) => 'company/' + name).join(' ')],
      2: ['touch ' + companyTeams.flatMap((team) => companyFiles.map((file) => 'company/' + team + '/' + file)).join(' ')],
      3: ['cp company/developers/report.txt company/testers/report-copy.txt'],
      4: ['mv company/testers/report-copy.txt company/devops/'],
      5: ['mv company/devops/report-copy.txt company/devops/report-final.txt'],
      6: ['rm company/shared/file3.txt'], 7: ['tree company'],
    },
  },
  asgn_2_3: {
    section: 'files', step: 4, mistake: 'ln original.txt hardlink.txt',
    goals: {
      0: ['echo "Production data" > original.txt'], 1: ['ln original.txt hardlink.txt'],
      2: ['ln -s original.txt symlink.txt'],
      3: ['ls -li original.txt hardlink.txt symlink.txt', 'readlink symlink.txt'],
      4: ['rm original.txt', 'cat hardlink.txt', { command: 'cat symlink.txt', code: 1 }],
      5: ['lsattr hardlink.txt'], 6: ['sudo chattr +i hardlink.txt', 'lsattr hardlink.txt'],
      7: [{ command: 'echo "Second line" >> hardlink.txt', code: 1 }, { command: 'rm hardlink.txt', code: 1 }],
      8: ['sudo chattr -i hardlink.txt', 'lsattr hardlink.txt'],
    },
  },
  asgn_3_1: {
    section: 'permissions', step: 5, mistake: 'chmod 770 /srv/projects/webapp',
    goals: {
      0: ['dev1', 'dev2', 'tester1'].map((name) => 'sudo useradd -m -s /bin/bash ' + name),
      1: ['sudo mkdir -p /srv/projects/webapp'],
      2: ['sudo chown dev1 /srv/projects/webapp'],
      3: ['sudo groupadd developers', 'sudo usermod -aG developers dev2', 'sudo chgrp developers /srv/projects/webapp'],
      4: ['sudo chmod 2770 /srv/projects/webapp', 'ls -ld /srv/projects/webapp'],
      5: ['sudo -u dev2 touch /srv/projects/webapp/report.txt', 'sudo -u dev2 cat /srv/projects/webapp/report.txt',
        { command: 'sudo -u tester1 cat /srv/projects/webapp/report.txt', code: 1 }],
      6: ['sudo chmod g+w /srv/projects/webapp', "stat -c '%a %A' /srv/projects/webapp"],
    },
  },
  asgn_5_1: {
    section: 'packages', step: 2, mistake: 'apt update',
    goals: {
      0: ['sudo apt update'], 1: ['sudo apt install nginx'], 2: ['sudo apt install git curl wget htop'],
      3: ['dpkg -l'], 4: ['apt show nginx'], 5: ['sudo apt upgrade'], 6: ['sudo apt remove htop'],
    },
  },
  asgn_8_1: {
    section: 'services', step: 2, mistake: 'systemctl start nginx',
    fixtures: { services: { 'nginx.service': { active: false, enabled: false, log: [] } } },
    goals: {
      0: ['sudo apt install nginx'], 1: ['sudo systemctl start nginx'],
      2: ['sudo systemctl stop nginx', { command: 'systemctl is-active nginx', code: 3 }],
      3: ['sudo systemctl restart nginx'], 4: ['sudo systemctl reload nginx'],
      5: ['sudo systemctl enable nginx', 'systemctl is-enabled nginx'], 6: ['sudo systemctl disable nginx'],
      7: ['systemctl list-units --type=service --state=running'], 8: ['systemctl status nginx'],
    },
  },
  asgn_10_1: {
    section: 'backup', step: 2, mistake: 'tar -tzf app.tar.gz',
    goals: {
      0: ['mkdir -p app restore', 'echo "Hello Linux" > app/notes.txt'],
      1: ['tar -czf app.tar.gz app'], 2: ['gzip -k app/notes.txt'],
      3: ['tar -xzf app.tar.gz -C restore'], 4: ['tar -tzf app.tar.gz', 'cat restore/app/notes.txt'],
      5: ['tar -czf app_2026-11-25.tar.gz app'],
      6: ['tar -czf app_2026-11-26.tar.gz app', 'ls app_2026-11-25.tar.gz app_2026-11-26.tar.gz'],
    },
  },
  ptask_1_2: {
    section: 'users', step: 5, fixtures: { accounts: users }, mistake: 'passwd -l alice',
    goals: {
      2: ['sudo chage -M 90 alice', 'sudo chage -l alice'],
      3: ['sudo usermod -L alice', 'sudo passwd -S alice'],
      4: ['sudo usermod -U alice', 'sudo passwd -S alice'],
      5: ['sudo chage -E 2027-12-31 alice', 'sudo chage -l alice'],
    },
  },
  asgn_1_1: {
    section: 'users', step: 2, mistake: 'id tester1',
    goals: {
      0: ['developer1', 'developer2', 'tester1', 'admin1'].map((name) => 'sudo useradd -m -s /bin/bash ' + name),
      1: ['developers', 'testers', 'admins'].map((name) => 'sudo groupadd ' + name),
      2: ['sudo usermod -aG developers developer1', 'sudo usermod -aG developers developer2', 'sudo usermod -aG testers tester1', 'sudo usermod -aG admins admin1'],
      3: ['developer1', 'developer2', 'tester1', 'admin1'].map((name) => 'sudo passwd ' + name),
      4: ['getent passwd', 'getent group'],
      5: ['id developer1', 'id developer2', 'id tester1', 'id admin1'],
      6: ['sudo userdel -r tester1', 'sudo useradd -m -s /bin/bash tester1', 'sudo usermod -aG testers tester1', 'sudo passwd tester1'],
    },
  },
  ptask_2_1: {
    section: 'files', step: 2, mistake: 'mkdir /opt/company/development/frontend',
    fixtures: { files: { '/opt': [null, 'root'] } },
    goals: {
      0: ['sudo mkdir -p /opt/company'],
      1: ['sudo mkdir -p ' + company(paths)],
      2: ['sudo touch ' + company(paths.map((name) => name + '/notes.txt')), 'tree /opt/company'],
    },
  },
  ptask_2_3: {
    section: 'files', step: 4, mistake: 'ln original.txt hardlink.txt',
    fixtures: { files: { '/home/alex/original.txt': 'Production data\n', '/home/alex/important.conf': 'APP_NAME=myapp\n' } },
    goals: {
      0: ['ln original.txt hardlink.txt', 'ln -s original.txt symlink.txt'],
      1: ['ls -li original.txt hardlink.txt'],
      2: ['rm original.txt', 'cat hardlink.txt', { command: 'cat symlink.txt', code: 1 }],
      3: ['ln -s important.conf app.conf', 'readlink app.conf'],
      4: ['find . -xtype l'],
    },
  },
  ptask_2_4: {
    section: 'files', step: 6, mistake: 'chattr +i important.conf',
    fixtures: { files: { '/home/alex/important.conf': 'APP_NAME=myapp\n' } },
    goals: {
      0: ['sudo chattr +i important.conf'], 1: ['lsattr important.conf'],
      2: [{ command: 'echo "Second line" > important.conf', code: 1 }, { command: 'rm important.conf', code: 1 }],
      3: ['sudo chattr -i important.conf', 'lsattr important.conf'],
    },
  },
  ptask_4_2: {
    section: 'processes', step: 6, mistake: 'kill %1',
    goals: {
      0: ['sleep 300 &', 'sleep 301 &', 'sleep 302 &', 'sleep 303 &', 'sleep 304 &', 'jobs'],
      1: ['fg %1', 'kill -STOP %2', 'bg %2'],
      2: ['kill -STOP %2', 'jobs'],
      3: ['kill -CONT %2', 'jobs'],
      4: ['kill -TERM %2', 'kill -KILL %3', 'jobs'],
    },
  },
  ptask_4_3: {
    section: 'processes', step: 5, mistake: 'nice -n -5 sleep 300',
    goals: {
      0: ['sleep 300 &', 'sleep 301 &', 'jobs'],
      1: ['nice -n 10 sleep 302 &', 'ps aux'],
      2: ['renice -n 15 -p 3003', 'ps aux'],
    },
  },
  ptask_5_1: {
    section: 'packages', step: 3, mistake: 'apt install nginx',
    goals: {
      0: ['sudo apt update', 'sudo apt install nginx git python3 curl wget htop tree'],
      1: ['dpkg -l nginx', 'dpkg -l git', 'dpkg -l python3', 'dpkg -l curl', 'dpkg -l wget', 'dpkg -l htop', 'dpkg -l tree'],
      2: ['dpkg -S /usr/bin/git'],
    },
  },
  ptask_7_1: {
    section: 'networking', step: 2, mistake: 'ip unknown',
    goals: { 0: ['ip addr show'], 1: ['ip link show'], 2: ['ip route'], 3: ['ip route show'] },
  },
  ptask_7_3: {
    section: 'firewall', step: 3, mistake: 'ufw allow ssh',
    goals: {
      0: ['sudo apt install ufw'],
      1: ['sudo ufw allow ssh'],
      2: ['sudo ufw allow http'],
      3: ['sudo ufw allow https'],
      4: ['sudo ufw deny 2222/tcp'],
      5: ['sudo ufw enable', 'sudo ufw status verbose'],
    },
  },
  ptask_8_1: {
    section: 'services', step: 2, mistake: 'systemctl stop nginx',
    fixtures: { services: { 'nginx.service': { active: false, enabled: false, log: [] } } },
    goals: {
      0: ['sudo apt install nginx'],
      1: ['sudo systemctl start nginx', 'sudo systemctl stop nginx'],
      2: ['sudo systemctl restart nginx', 'sudo systemctl reload nginx'],
      3: ['sudo systemctl enable nginx', 'systemctl is-enabled nginx'],
      4: ['sudo systemctl disable nginx', { command: 'systemctl is-enabled nginx', code: 1 }],
      5: ['systemctl status nginx', 'journalctl -u nginx'],
    },
  },
  ptask_13_1: {
    section: 'scheduling', step: 3, mistake: 'crontab -l',
    goals: {
      0: ['echo "*/5 * * * * df -h" > schedule', 'crontab schedule', 'crontab -l'],
      1: ['echo "0 23 * * * /opt/scripts/backup.sh" >> schedule', 'crontab schedule', 'crontab -l'],
      2: ['echo "0 0 * * 0 /opt/scripts/archive_logs.sh" >> schedule', 'crontab schedule', 'crontab -l'],
      3: ["echo '" + labCron + "' >> schedule", 'crontab schedule', 'crontab -l'],
    },
  },
  ptask_13_2: {
    section: 'scheduling', step: 4, mistake: 'atrm 1',
    goals: {
      0: ['echo "/opt/scripts/archive_logs.sh" | at 02:00 tomorrow'],
      1: ['atq'],
      2: ['atrm 1', 'atq'],
    },
  },
  ptask_14_1: {
    section: 'monitoring', step: 2, mistake: 'ping missing-host',
    goals: { 0: ['top -b -n 1'], 1: ['free -h'], 2: ['uptime'], 3: ['swapon --show'], 4: ['df -h'], 5: ['iostat -xz 1 3'], 6: ['ip -s link show dev eth0'] },
  },
  asgn_14_2: {
    section: 'monitoring', step: 3, mistake: 'df /unknown',
    goals: { 0: ['free -h'], 1: ['vmstat 1 5'], 2: ['swapon --show'], 3: ['df -h'], 4: ['iostat -xz 1 3'] },
  },
};

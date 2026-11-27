# Linux sections 1–11 command matrix

Every checked reference command ran through the browser’s JavaScript shell model. Nonzero exit codes include deliberate errors required for diagnosis. Guided recordings are identified in the coverage inventory and use the current course’s fixture mechanism. Only output produced by the actual command handlers appears as observation evidence for the new tasks.

Total: 1438 command invocations across 546 exercises, 929 unique command strings.

| Reference command | Handlers observed | Exit codes | Example lab IDs | Example virtual result |
| --- | --- | --- | --- | --- |
| !! | pwd | 0 | audit-commands-status | /home/alex |
| ./deploy.sh | ./deploy.sh | 0 | work-permissions-deploy-script, checkpoint-permissions | deploy ready |
| ./healthcheck.sh | ./healthcheck.sh | 0 | capstone-web-server | <h1>LearnHub status</h1> |
| ./report.sh | ./report.sh | 0 | independent-permissions-interpreter-vs-exec | handoff ready |
| ^Z | ^Z | 148 | learn-processes-6, independent-processes-foreground-roundtrip | [1]+  Stopped    sleep 300 |
| alias ll='ls -l' | alias | 0 | audit-commands-help | Silent on completion |
| apropos directory | apropos | 0 | audit-commands-help, guided-commands-manual-search | ls (1) - list directory contents / pwd (1) - print the name of the current working directory |
| apt --version | apt | 0 | learn-packages-1 | apt 2.7.14 (amd64) |
| apt -s install nginx | apt | 0 | learn-packages-5 | Reading package lists... Done / Building dependency tree... Done |
| apt list --installed | apt | 0 | l_5_guide-908b9610f612 | Listing... / bash/noble,now 5.2.21-2ubuntu4 amd64 [installed] |
| apt list --installed nginx | apt | 0 | l_5_guide-5ad9c89f2b3f | Listing... |
| apt list --upgradable | apt | 0 | learn-packages-2, learn-packages-3, l_5_guide-84687e7ae58f, work-packages-patch-nginx | Listing... / curl/noble 8.5.0-2ubuntu10.6 amd64 [upgradable from: 8.5.0-2ubuntu10] |
| apt search nginx | apt | 0 | l_5_guide-a908b1dadcfe, l_5_guide-bd7e47ff8bfa | Sorting... Done / Full Text Search... Done |
| apt show htop | apt | 0 | learn-packages-4 | Package: htop / Version: 3.3.0-4build1 |
| apt show nginx | apt | 0 | learn-packages-5, learn-packages-11, l_5_guide-e89618f81694, asgn_5_1 | Package: nginx / Version: 1.24.0-2ubuntu7 |
| apt-cache policy nginx | apt-cache | 0 | learn-packages-1, learn-packages-5, audit-packages-active-lock, guided-packages-candidate-info | nginx: /   Installed: (none) |
| apt-mark showhold | apt-mark | 0 | learn-packages-3, work-packages-held-upgrade | curl |
| bash report.sh | bash | 0 | independent-permissions-interpreter-vs-exec | handoff ready |
| bg %1 | bg | 0 | learn-processes-6, independent-processes-foreground-roundtrip | [1]+ sleep 300 & |
| bg %2 | bg | 0 | ptask_4_2 | [2]+ sleep 301 & |
| cat /etc/group | cat | 0 | asgn_1_2 | root:x:0: / alex:x:1000: |
| cat /etc/hostname | cat | 0 | learn-filesystems-7 | web01 |
| cat /etc/os-release | cat | 0 | l_5_guide-45b32a87156f, l_5_guide-9be9efb6d7a5, learn-filesystems-4, learn-filesystems-7 | PRETTY_NAME="Ubuntu 24.04.1 LTS" / NAME="Ubuntu" |
| cat /etc/os-release \| head -1 | cat, head | 0 | learn-basics-5, learn-packages-1 | PRETTY_NAME="Ubuntu 24.04.1 LTS" |
| cat /etc/os-relese \| head -1 | cat, head | 0 | learn-basics-5 | cat: /etc/os-relese: No such file or directory |
| cat /etc/passwd | cat | 0 | l_1_guide-c5bac94b4cb4, asgn_1_2 | root:x:0:0::/root:/bin/bash / alex:x:1000:1000:Alex:/home/alex:/bin/bash |
| cat /mnt/data/report.txt | cat | 0 | learn-filesystems-30 | persistent example |
| cat /mnt/data/underneath.txt | cat | 1 | learn-filesystems-25 | cat: /mnt/data/underneath.txt: No such file or directory |
| cat /proc/3120/status | cat | 0 | audit-processes-stop-and-resume | Name:	python / State:	R (running) |
| cat /proc/3302/status | cat | 0 | audit-processes-background-pid | Name:	sleep / State:	S (sleeping) |
| cat /proc/cpuinfo \| head -3 | cat, head | 0 | learn-filesystems-9 | processor	: 0 / vendor_id	: GenuineIntel |
| cat /proc/filesystems \| head -5 | cat, head | 0 | learn-filesystems-1 | nodev	sysfs / nodev	tmpfs |
| cat /proc/meminfo \| head -3 | cat, head | 0 | learn-filesystems-9 | MemTotal:        4096000 kB / MemFree:         2134300 kB |
| cat /proc/uptime | cat | 0 | learn-filesystems-9 | 86400.52 291284.18 |
| cat /usr/share/doc/kernel-lab/copyright | cat | 0 | audit-basics-files-and-licenses | License: GPL-2.0-only WITH Linux-syscall-note |
| cat /var/www/html/student.html | cat | 0 | learn-packages-7 | Student’s web page |
| cat < notes.txt \| head -1 | cat, head | 0 | audit-commands-streams | buy milk |
| cat > config.txt <<'EOF' ↵ APP_NAME=myapp ↵ APP_PORT=8000 ↵ APP_ENV=development ↵ EOF | cat | 0 | c1-lab-lab1, l_2_guide-abd8f2ed8081 | Silent on completion |
| cat > hello.sh <<'EOF' ↵ #!/usr/bin/env bash ↵ echo "Hello DevOps" ↵ EOF | cat | 0 | l_3_guide-73221c797aef | Silent on completion |
| cat > myapp.service <<'UNIT' ↵ [Unit] ↵ Description=My App ↵ After=network.target ↵  ↵ [Service] ↵ ExecStart=/usr/bin/python3 /opt/myapp/app.py ↵ Restart=on-failure ↵ User=alex ↵  ↵ [Install] ↵ WantedBy=multi-user.target ↵ UNIT | cat | 0 | learn-services-10 | Silent on completion |
| cat config.txt | cat | 0 | l_2_guide-fixture-060fc98a3946, audit-files-write-and-archive | PORT=8080 |
| cat current/health.txt | cat | 0 | work-files-dangling-release | ready |
| cat errors.txt | cat | 0 | audit-commands-streams | ls: cannot access 'absent': No such file or directory |
| cat hardlink.txt | cat | 0 | c1-lab-lab2, ptask_2_3, asgn_2_3 | Production data / Second line |
| cat hardlink.txt symlink.txt | cat | 0 | c1-lab-lab2 | Production data / Second line |
| cat notes-copy.txt | cat | 0 | audit-files-copy-metadata | buy milk / deploy at 5pm |
| cat notes.txt | cat | 0 | audit-basics-files-and-licenses, learn-commands-4, learn-commands-7 | buy milk / deploy at 5pm |
| cat Notes.txt | cat | 0 | audit-basics-files-and-licenses, work-basics-case-mismatch | Separate file |
| cat report.txt | cat | 0, 1 | audit-commands-streams, capstone-incident-drill | ls: cannot access 'absent': No such file or directory |
| cat symlink.txt | cat | 1 | c1-lab-lab2, ptask_2_3, asgn_2_3 | cat: /home/alex/original.txt: No such file or directory |
| cd - | cd | 0 | learn-commands-3, l_2_guide-60ea81a61c5b | /home |
| cd . | cd | 0 | audit-commands-paths | Silent on completion |
| cd .. | cd | 0 | learn-commands-3, l_2_guide-60ea81a61c5b | Silent on completion |
| cd / | cd | 0 | learn-filesystems-23, independent-filesystems-busy-release | Silent on completion |
| cd /home | cd | 0 | learn-commands-3 | Silent on completion |
| cd /mnt/data | cd | 0 | learn-filesystems-23, independent-filesystems-busy-release | Silent on completion |
| cd /srv/myapp | cd | 0 | l_2_guide-fixture-8beaa1b6389d | Silent on completion |
| cd /srv/releases/current | cd | 0 | work-commands-release-worktree, checkpoint-commands | Silent on completion |
| cd /var | cd | 0 | learn-filesystems-18 | Silent on completion |
| cd /var/log | cd | 0 | l_2_guide-60ea81a61c5b | Silent on completion |
| cd ~ | cd | 0 | learn-commands-3, learn-commands-7, l_2_guide-60ea81a61c5b | Silent on completion |
| cd ~/permission-lab | cd | 0 | l_3_guide-b54685672214 | Silent on completion |
| cd ~/python-demo | cd | 0 | l_5_guide-d83f97af7bc2 | Silent on completion |
| cd alex | cd | 0 | learn-commands-3 | Silent on completion |
| cd node-demo | cd | 0 | l_5_guide-14b05039afab | Silent on completion |
| cd projects | cd | 0 | l_2_guide-3e7027e9c71a | Silent on completion |
| chmod 1700 private | chmod | 0 | audit-permissions-special-display | Silent on completion |
| chmod 2640 marker | chmod | 0 | audit-permissions-special-display | Silent on completion |
| chmod 600 .ssh/id_ed25519 | chmod | 0 | work-permissions-private-key, checkpoint-permissions | Silent on completion |
| chmod 600 private.key | chmod | 0 | l_3_guide-fixture-51ce2c6d9ca7 | Silent on completion |
| chmod 600 report.txt | chmod | 0 | audit-permissions-acl-mask, work-permissions-report-readable, capstone-incident-drill | Silent on completion |
| chmod 640 notes.txt | chmod | 0 | audit-files-copy-metadata | Silent on completion |
| chmod 644 app.py | chmod | 0 | l_3_guide-fixture-6aa2365d85a0 | Silent on completion |
| chmod 644 config.yaml | chmod | 0 | l_3_guide-fixture-9c06f2d7e6f9 | Silent on completion |
| chmod 700 .ssh | chmod | 0 | work-permissions-private-key, checkpoint-permissions | Silent on completion |
| chmod 700 private-directory | chmod | 0 | l_3_guide-fixture-dc1cfd3f3d9e | Silent on completion |
| chmod 700 report.sh | chmod | 0 | independent-permissions-interpreter-vs-exec | Silent on completion |
| chmod 750 deploy.sh | chmod | 0 | work-permissions-deploy-script, checkpoint-permissions | Silent on completion |
| chmod 750 file.txt | chmod | 0 | l_3_guide-fixture-7e9d0af1cd1e | Silent on completion |
| chmod 750 healthcheck.sh | chmod | 0 | capstone-web-server | Silent on completion |
| chmod 750 hello.sh | chmod | 0 | l_3_guide-73221c797aef | Silent on completion |
| chmod 755 deploy.sh | chmod | 0 | l_3_guide-fixture-3f0061841dac | Silent on completion |
| chmod a+r public.txt | chmod | 0 | l_3_guide-fixture-1f8f9e0ce7d3 | Silent on completion |
| chmod g+w shared.txt | chmod | 0 | l_3_guide-fixture-546baa1872df | Silent on completion |
| chmod o-r secret.txt | chmod | 0 | l_3_guide-fixture-bfc67859c235 | Silent on completion |
| chmod u+x app.py | chmod | 0 | l_3_guide-fixture-dd0b7d538c4f | Silent on completion |
| chmod u+x deploy.sh | chmod | 0 | l_3_guide-fixture-85762b6971d8 | Silent on completion |
| chmod u=rw,g=r,o= config.txt | chmod | 0 | l_3_guide-fixture-a06e59a9e70f | Silent on completion |
| command -v apt | command | 0 | l_5_guide-9be9efb6d7a5 | /usr/bin/apt |
| command -v python3 | command | 0 | l_2_guide-5ede1f15ba40, l_4_guide-a4dfbcbb326f | /usr/bin/python3 |
| command -v systemctl | command | 0 | l_1_guide-bc796137eb8e | /usr/bin/systemctl |
| cp -a source-directory backup-directory | cp | 0 | l_2_guide-fixture-46fc8a49a472 | Silent on completion |
| cp -iv config.txt config.backup | cp | 0 | l_2_guide-fixture-684112aaeeba | Silent on completion |
| cp -p notes.txt notes-copy.txt | cp | 0 | audit-files-copy-metadata | Silent on completion |
| cp -r source-directory destination-directory | cp | 0 | l_2_guide-fixture-3d20583a8f45 | Silent on completion |
| cp -r source/ destination/ | cp | 0 | l_2_guide-fixture-f56e723a7f52 | Silent on completion |
| cp company/developers/report.txt company/testers/report-copy.txt | cp | 0 | asgn_2_1 | Silent on completion |
| cp config.txt /tmp/ | cp | 0 | l_2_guide-fixture-3b7860d31e60 | Silent on completion |
| cp file1.txt file2.txt /tmp/ | cp | 0 | l_2_guide-fixture-97490b557b3b | Silent on completion |
| cp hello.txt projects/backend/config/hello.txt | cp | 0 | c1-lab-lab1 | Silent on completion |
| cp notes.txt review-candidate.txt | cp | 0 | independent-files-preserve-target | Silent on completion |
| cp projects/app.py release/config/app.py | cp | 0 | work-files-assemble-release, checkpoint-files | Silent on completion |
| cp source.txt destination.txt | cp | 0 | l_2_guide-fixture-0faa40f84a72 | Silent on completion |
| curl -fsS http://localhost/ | curl | 0 | capstone-web-server | <h1>LearnHub status</h1> |
| curl -I http://localhost > http-check.txt | curl | 0 | checkpoint-services | Silent on completion |
| curl -I localhost | curl | 0 | learn-services-12 | HTTP/1.1 200 OK / Content-Type: text/plain |
| curl -v http://127.0.0.1:8000/ | curl | 0 | l_4_guide-891dc8640f12 | OK |
| curl -v http://127.0.0.1:8000/health | curl | 0 | l_8_guide-1eb4f4faeda6 | OK |
| curl http://127.0.0.1:8000/health | curl | 0 | l_8_guide-e14eaa69e492 | OK |
| date +%F | date | 0 | audit-commands-host-status | 2026-11-25 |
| df -h | df | 0 | c1-lab-lab6, l_2_guide-3c9c3a25f60d, l_6_guide-0e59f6f22692, l_6_guide-da00bc63c299 | Filesystem      Size  Used Avail Use% Mounted on / /dev/sda1        40G   18G   20G  48% / |
| df -h --total | df | 0 | learn-filesystems-16 | Filesystem  Size  Used  Avail  Use%  Mounted on / /dev/sda1   1G    140M  884M   14%   /boot |
| df -h / | df | 0 | learn-filesystems-2, learn-filesystems-15, work-filesystems-var-full, work-filesystems-three-command-disk-triage | Filesystem  Size  Used  Avail  Use%  Mounted on / /dev/sda2   49G   3.6G  43G    8%    / |
| df -h /data > capacity.txt | df | 0 | capstone-data-disk | Silent on completion |
| df -h /etc/os-release | df | 0 | learn-filesystems-4 | Filesystem  Size  Used  Avail  Use%  Mounted on / /dev/sda2   49G   3.6G  43G    8%    / |
| df -h /mnt/data | df | 0 | learn-filesystems-25 | Filesystem  Size  Used  Avail  Use%  Mounted on / /dev/sda2   49G   3.6G  43G    8%    / |
| df -h /var/log | df | 0 | learn-filesystems-14, learn-filesystems-17, learn-filesystems-19 | Filesystem  Size  Used  Avail  Use%  Mounted on / /dev/sda2   49G   47G   0      100%  / |
| df -hT | df | 0 | learn-filesystems-14, learn-filesystems-16 | Filesystem  Type      Size  Used  Avail  Use%  Mounted on / /dev/sda1   vfat      1G    140M  884M   14%   /boot |
| df -hT -x tmpfs | df | 0 | learn-filesystems-16 | Filesystem  Type      Size  Used  Avail  Use%  Mounted on / /dev/sda1   vfat      1G    140M  884M   14%   /boot |
| df -hT /data > data-capacity.txt | df | 0 | checkpoint-filesystems | Silent on completion |
| df -hT /mnt/data | df | 0 | learn-filesystems-29 | Filesystem  Type  Size  Used  Avail  Use%  Mounted on / /dev/sdb1   ext4  20G   16M   19G    1%    /mnt/data |
| df -hT /var/log > log-mount.txt | df | 0 | independent-filesystems-identify-data-mount | Silent on completion |
| df -i | df | 0 | c1-lab-lab6, l_2_guide-51a18ed34497, l_6_guide-21564350eb2d, l_6_guide-632d4df34096 | Filesystem      Inodes  IUsed   IFree IUse% Mounted on / /dev/sda1      2621440 184320 2437120    8% / |
| df -i / | df | 0 | learn-filesystems-15, guided-filesystems-inode-report | Filesystem  Inodes   IUsed    IFree  IUse%  Mounted on / /dev/sda2   3211198  3211198  0      100%   / |
| diff -q notes.txt notes-copy.txt | diff | 1 | audit-files-copy-metadata | Files notes.txt and notes-copy.txt differ |
| diff notes.txt notes-copy.txt | diff | 0 | audit-files-copy-metadata | Silent on completion |
| disown %1 | disown | 0 | audit-processes-background-pid, work-processes-detach-report | Silent on completion |
| dnf --version | dnf | 0 | audit-packages-rpm-inventory | 4.14.0 |
| dnf history | dnf | 0 | learn-packages-8 | ID \| Command line / 1  \| install -y nginx |
| dnf info nginx | dnf | 0 | learn-packages-8 | Name         : nginx / Version      : 1.24.0 |
| dnf list installed | dnf | 0 | learn-packages-8 | Installed Packages / bash.x86_64  5.1.8-9.el9  @appstream |
| dnf provides /usr/sbin/nginx | dnf | 0 | learn-packages-8 | nginx-1.24.0-4.el9.x86_64 : A high performance web server / Filename     : /usr/sbin/nginx |
| dpkg --version | dpkg | 0 | learn-packages-1 | Debian dpkg package management program version 1.22.6 (amd64). |
| dpkg -l | dpkg | 0 | l_5_guide-23ae41744e9e, asgn_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l \| grep nginx | dpkg, grep | 0 | learn-packages-5, learn-packages-10 | ii  nginx            1.24.0-2ubuntu7      amd64 / ii  nginx-common     1.24.0-2ubuntu7      all |
| dpkg -l curl | dpkg | 0 | ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l git | dpkg | 0 | ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l git tree > packages.txt | dpkg | 0 | checkpoint-packages | Silent on completion |
| dpkg -l htop | dpkg | 0 | learn-packages-4, ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l nginx | dpkg | 0, 1 | learn-packages-10, learn-packages-11, ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -L nginx | dpkg | 0 | learn-packages-6 | /usr/sbin/nginx |
| dpkg -l python3 | dpkg | 0 | ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l tree | dpkg | 0 | ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -l wget | dpkg | 0 | ptask_5_1 | Desired=Unknown/Install/Remove/Purge/Hold / \|\|/ Name             Version              Architecture |
| dpkg -S /etc/nginx/nginx.conf | dpkg | 0 | learn-packages-6 | nginx-common: /etc/nginx/nginx.conf |
| dpkg -S /usr/bin/git | dpkg | 0 | ptask_5_1 | git: /usr/bin/git |
| dpkg -S /usr/sbin/nginx | dpkg | 0 | learn-packages-6 | nginx: /usr/sbin/nginx |
| dpkg -S /usr/sbin/nginx > nginx-owner.txt | dpkg | 0 | independent-packages-package-file-owner | Silent on completion |
| du -ah /var/log \| sort -rh \| head -5 | du, sort, head | 0 | learn-filesystems-17 | 44G	/var/log/service.log / 44G	/var/log |
| du -h --max-depth=1 /var \| sort -h | du, sort | 0 | learn-filesystems-17 | 4K	/var/tmp / 8K	/var/cache |
| du -sh --exclude='*.log' /var/log | du | 0 | learn-filesystems-18 | 24M	/var/log |
| du -sh * | du | 0 | learn-filesystems-18 | 8K	cache / 160M	lib |
| du -sh /var/log | du | 0 | learn-filesystems-19 | 44G	/var/log |
| echo 'new content' > notes-copy.txt | echo | 0 | audit-files-copy-metadata | Silent on completion |
| echo 'plain text' > report.jpg | echo | 0 | audit-files-indexed-search | Silent on completion |
| echo 'UUID=00000000-0000-0000-0000-000000000000 /mnt/missing ext4 defaults 0 2' \| sudo tee -a /etc/fstab | echo, tee | 0 | learn-filesystems-22 | UUID=00000000-0000-0000-0000-000000000000 /mnt/missing ext4 defaults 0 2 |
| echo 'UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /mnt/data ext4 defaults 0 2' \| sudo tee -a /etc/fstab | echo, tee | 0 | learn-filesystems-21, learn-filesystems-29 | UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /mnt/data ext4 defaults 0 2 |
| echo "$HOME" | echo | 0 | audit-commands-paths | /home/alex |
| echo "$PATH" | echo | 0 | audit-commands-paths | /usr/local/bin:/usr/bin:/bin |
| echo "connected as $(whoami) on $(hostname)" | echo | 0 | audit-commands-status | connected as alex on web01 |
| echo "Deploy" | echo | 0 | learn-commands-4 | Deploy |
| echo "Deploy" > notes.txt | echo | 0 | learn-commands-4 | Silent on completion |
| echo "Hello Linux" > hello.txt | echo | 0 | c1-lab-lab1, l_2_guide-dd712a9a3823 | Silent on completion |
| echo "persistent example" \| sudo tee /mnt/data/report.txt | echo, tee | 0 | learn-filesystems-30 | persistent example |
| echo "Production data" > original.txt | echo | 0 | c1-lab-lab2, l_2_guide-9c8fe427b4e0, asgn_2_3 | Silent on completion |
| echo "Second line" > audit.log | recorded fixture or parser action | 1 | c1-lab-lab3 | bash: audit.log: Permission denied |
| echo "Second line" > important.conf | recorded fixture or parser action | 1 | ptask_2_4 | bash: important.conf: Permission denied |
| echo "Second line" >> audit.log | echo | 0 | c1-lab-lab3 | Silent on completion |
| echo "Second line" >> hardlink.txt | recorded fixture or parser action | 1 | asgn_2_3 | bash: hardlink.txt: Permission denied |
| echo "Second line" >> hello.txt | echo | 0 | l_2_guide-d9e13ea42df9 | Silent on completion |
| echo "Second line" >> original.txt | echo | 0 | c1-lab-lab2 | Silent on completion |
| echo "Test" >> notes.txt | echo | 0 | learn-commands-4 | Silent on completion |
| echo $! | echo | 0 | audit-processes-background-pid | 3302 |
| echo $$ | echo | 0 | guided-basics-shell-pid, audit-processes-background-pid | 2817 |
| echo $PATH | echo | 0 | learn-filesystems-5 | /usr/local/bin:/usr/bin:/bin |
| echo no \| cp -i .bashrc notes-copy.txt | echo, cp | 0 | audit-files-copy-metadata | cp: overwrite 'notes-copy.txt'? |
| echo no \| rm -i keep.log | echo, rm | 0 | audit-files-confirm-removal | rm: remove regular empty file 'keep.log'? |
| echo reviewed > report.txt | echo | 0 | audit-permissions-acl-mask | Silent on completion |
| echo yes \| rm -i scratch.log | echo, rm | 0 | audit-files-confirm-removal | rm: remove regular empty file 'scratch.log'? |
| false \|\| echo recovered | false, echo | 0 | audit-commands-status | recovered |
| false; echo $? | false, echo | 0 | audit-commands-status, guided-commands-last-status, checkpoint-commands | 1 |
| fg %1 | fg | 0 | learn-processes-6, ptask_4_2, independent-processes-foreground-roundtrip | sleep 300 |
| file /bin | file | 0 | learn-filesystems-5 | /bin: symbolic link to usr/bin |
| file app.log | file | 0 | l_2_guide-96c55db7563f | app.log: cannot open (No such file or directory) |
| file config.txt | file | 0 | c1-lab-lab1 | config.txt: ASCII text |
| file report.jpg | file | 0 | audit-files-indexed-search | report.jpg: ASCII text |
| find . -name report.jpg | find | 0 | audit-files-indexed-search | ./report.jpg |
| find . -xtype l | find | 0 | ptask_2_3 | ./symlink.txt |
| find . -xtype l > dangling.txt | find | 0 | independent-files-discover-dangling | Silent on completion |
| find /etc -name sshd_config | find | 0 | c1-lab-lab4 | /etc/ssh/sshd_config |
| find /srv -iname "*.log" | find | 0 | l_2_guide-0197cf552a99 | Silent on completion |
| find /srv -name "config.yaml" | find | 0 | l_2_guide-f54edfe06cd9 | Silent on completion |
| find /srv -type d | find | 0 | l_2_guide-0b7386b694ad | /srv |
| find /srv -type f | find | 0 | l_2_guide-87e073d01dd0 | Silent on completion |
| find /srv -type f -empty | find | 0 | l_2_guide-a15dcbc7e213 | Silent on completion |
| find /srv -type f -perm -0002 > writable-files.txt | find | 0 | work-permissions-access-audit | Silent on completion |
| find /tmp/myapp-test -type f -name "*.tmp" -print | find | 0 | l_2_guide-fixture-192f571f2f6b | Silent on completion |
| find /usr/bin -type f -perm -4000 > setuid-files.txt | find | 0 | work-permissions-access-audit | Silent on completion |
| find app -type f -name "*.log" -exec echo {} \; > inventory.txt | find | 0 | work-files-scan-logs | Silent on completion |
| findmnt | findmnt | 0 | l_6_guide-2d570114e6c8 | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt --verify | findmnt | 0, 1 | learn-filesystems-21, learn-filesystems-22, learn-filesystems-29 | Success, no errors or warnings detected |
| findmnt -T . | findmnt | 0 | c1-lab-lab3 | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt -T /data -o TARGET,SOURCE,FSTYPE,OPTIONS | findmnt | 0 | l_6_guide-a9ffaa54b870 | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt -T /path/to/file | findmnt | 0 | l_3_guide-82b0e000143d | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt -T /var/log | findmnt | 0 | l_6_guide-9b07ab5d242c | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt -T deploy.sh | findmnt | 0 | l_3_guide-e19b02046495 | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt -T important.conf | findmnt | 0 | l_2_guide-7968a4464de2, l_2_guide-bb7e290fa47f | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt / | findmnt | 0 | learn-filesystems-1, learn-filesystems-4, audit-filesystems-ext-metadata | TARGET  SOURCE     FSTYPE  OPTIONS / /       /dev/sda2  ext4    rw,relatime |
| findmnt /data | findmnt | 0 | l_6_guide-254ada39cd34, l_6_guide-91afd1cf6fb1, l_6_guide-c9ec00d09168 | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| findmnt /mnt/data | findmnt | 0 | learn-filesystems-13, learn-filesystems-20, learn-filesystems-21, learn-filesystems-29 | TARGET     SOURCE     FSTYPE  OPTIONS / /mnt/data  /dev/sdb1  vfat    rw,relatime |
| findmnt /proc >> runtime.txt | findmnt | 0 | independent-filesystems-runtime-report | Silent on completion |
| free -h | free | 0 | l_4_guide-a74edabaac82 | total        used        free      shared  buff/cache   available / Mem:           7.7Gi       2.1Gi       3.0Gi        52Mi       2.6Gi       5.3Gi |
| free -h \| grep Mem | free, grep | 0 | independent-basics-cpu-memory | Mem:           7.7Gi       2.1Gi       3.0Gi        52Mi       2.6Gi       5.3Gi |
| getent group | getent | 0 | asgn_1_1 | root:x:0: / alex:x:1000: |
| getent group dev > access-audit.txt | getent | 0 | capstone-team-access | Silent on completion |
| getent group dev > team.txt | getent | 0 | work-groups-audit-team, checkpoint-groups | Silent on completion |
| getent group developers | getent | 0 | l_1_guide-fixture-8fc0ee314e46 | developers:x:2000: |
| getent group ops >> access-audit.txt | getent | 0 | capstone-team-access | Silent on completion |
| getent passwd | getent | 0 | l_1_guide-1cca74282704, asgn_1_1 | root:x:0:0::/root:/bin/bash / alex:x:1000:1000:Alex:/home/alex:/bin/bash |
| getent passwd alex | getent | 0 | guided-users-lookup-account | alex:x:1000:1000:Alex:/home/alex:/bin/bash |
| getent passwd alice | getent | 0 | c1-lab-users, l_1_guide-fixture-b69b276577e1, l_1_guide-fixture-c4f5b893a7c8 | alice:x:1001:1001::/home/alice:/bin/bash |
| getent passwd bob | getent | 0 | c1-lab-users | bob:x:1002:1002::/home/bob:/bin/bash |
| getent passwd deploy | getent | 0 | l_1_guide-fixture-febe08e3c445 | deploy:x:1006:1006::/home/deploy:/bin/bash |
| getent passwd deployer | getent | 0 | l_1_guide-fixture-80242d7252f6 | deployer:x:1004:1004::/srv/home/deployer:/bin/bash |
| getent passwd developer1 | getent | 0 | l_1_guide-fixture-a94d6d28f1da | developer1:x:1003:1003::/home/developer1:/bin/bash |
| getfacl report.txt | getfacl | 0 | audit-permissions-acl-mask | # file: report.txt / # owner: alex |
| grep -E '^[^:]*:[^:]*:[1-9][0-9]{3,}:' /etc/passwd > ordinary-users.txt | grep | 0 | work-permissions-access-audit | Silent on completion |
| grep -v not-a-real-uuid /etc/fstab.bak \| sudo tee /etc/fstab | grep, tee | 0 | work-filesystems-repair-fstab | UUID=3f2c3510-53de-45f3-8c2f-316587d7d221 / ext4 defaults 0 1 |
| grep APPROVED "release notes.txt" > /home/alex/approved.txt | grep | 0 | checkpoint-commands | Silent on completion |
| grep APPROVED "release notes.txt" > approved.txt | grep | 0 | work-commands-quote-spaces | Silent on completion |
| grep UID_MIN /etc/login.defs | grep | 0 | audit-users-home-skeleton | UID_MIN 1000 / SYS_UID_MIN 100 |
| groups | groups | 0 | l_1_guide-3935fe2447ac | alex sudo |
| groups alice | groups | 0 | l_1_guide-fixture-9d5e61717ccf | alice : alice developers |
| head -1 /etc/os-release | head | 0 | audit-basics-files-and-licenses, work-basics-shift-handoff, work-basics-ticket-build-info, checkpoint-basics | PRETTY_NAME="Ubuntu 24.04.1 LTS" |
| head -1 /etc/os-release > os-inventory.txt | head | 0 | independent-basics-os-report | Silent on completion |
| head -1 /proc/meminfo | head | 0 | work-filesystems-directory-tour | MemTotal:        4096000 kB |
| head -1 /proc/meminfo > runtime.txt | head | 0 | independent-filesystems-runtime-report | Silent on completion |
| head -n 1 notes.txt | head | 0 | audit-commands-streams | buy milk |
| head -n 20 app.log | head | 0 | l_2_guide-fixture-6eed9c52036b | Silent on completion |
| history | history | 0 | audit-commands-status | 1  false \|\| echo recovered /     2  true && echo ready |
| history 3 | history | 0 | learn-commands-6 | 1  pwd /     2  ls |
| hostname | hostname | 0 | audit-basics-identity, work-basics-shift-handoff, checkpoint-basics, capstone-onboard-server | web01 |
| htop | htop | 0 | l_4_guide-9b4f4002fc8f | top - 10:42:00 up 2 days, 1 user, load average: 0.45, 0.60, 0.70 / Tasks: 3 total, 0 running, 3 sleeping, 0 stopped, 0 zombie |
| htop --version | htop | 0 | learn-packages-4 | htop 3.3.0 |
| id | id | 0 | l_2_guide-bb7e290fa47f, l_1_guide-3935fe2447ac, l_1_guide-ca5aa719e0c5, audit-groups-session-groups | uid=1000(alex) gid=1000(alex) groups=1000(alex),27(sudo) |
| id -gn | id | 0 | audit-groups-session-groups | team |
| id -u | id | 0 | audit-basics-identity, work-basics-shift-handoff, checkpoint-basics | 1000 |
| id admin1 | id | 0 | asgn_1_1, asgn_1_2 | uid=1004(admin1) gid=1004(admin1) groups=1004(admin1),1007(admins) |
| id alex | id | 0 | audit-groups-session-groups | uid=1000(alex) gid=1000(alex) groups=1000(alex),27(sudo),2201(team) |
| id alice | id | 0 | c1-lab-users, l_1_guide-fixture-dea7f1b88d71, l_1_guide-fixture-4e784a373e4a | uid=1001(alice) gid=1001(alice) groups=1001(alice) |
| id appadmin | id | 0 | l_1_guide-fixture-a6662aae871c | uid=1500(appadmin) gid=1500(appadmin) groups=1500(appadmin) |
| id bob | id | 0 | c1-lab-users | uid=1002(bob) gid=1002(bob) groups=1002(bob) |
| id build | id | 0 | audit-users-home-skeleton | uid=1001(build) gid=1002(build) groups=1002(build),1001(builders) |
| id developer1 | id | 0 | l_1_guide-fixture-d8bfafedf22f, asgn_1_1 | uid=1003(developer1) gid=1003(developer1) groups=1003(developer1) |
| id developer2 | id | 0 | asgn_1_1 | uid=1002(developer2) gid=1002(developer2) groups=1002(developer2),1005(developers) |
| id myapp | id | 0 | l_1_guide-fixture-2d61130c964e | uid=998(myapp) gid=998(myapp) groups=998(myapp) |
| id tester1 | id | 0 | asgn_1_1 | uid=1003(tester1) gid=1003(tester1) groups=1003(tester1),1006(testers) |
| iostat -xz 1 | iostat | 0 | l_4_guide-21b91b69066a, l_6_guide-1900896e19f4, l_6_guide-8975ba6eb747 | Device             tps    kB_read/s    kB_wrtn/s / sda               4.00         6.00         4.00 |
| jobs | jobs | 0 | l_4_guide-44414c602f04, ptask_4_2, ptask_4_3, audit-processes-background-pid | [1]   Running    sleep 300 & / [2]   Running    sleep 301 & |
| jobs -l | jobs | 0 | learn-processes-6, l_4_guide-2f3f7dcdc273, independent-processes-foreground-roundtrip | [1]+  3302 Running    sleep 300 & |
| journalctl --disk-usage | journalctl | 0 | l_8_guide-35805e359cd4 | Archived and active journals take up 8.0M in the file system. |
| journalctl -b | journalctl | 0 | l_8_guide-bc73d14fb6ef | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. / Nov 25 09:00:00 web01 systemd[1]: Started ssh.service. |
| journalctl -b -1 | journalctl | 0 | l_8_guide-249e43c1818b | -- No entries -- |
| journalctl -p err -b | journalctl | 0 | l_8_guide-8ef5bde94143 | -- No entries -- |
| journalctl -u myapp -n 100 --no-pager | journalctl | 0 | l_4_guide-947bf41240ad, l_5_guide-04ae530aba0b | -- No entries -- |
| journalctl -u myapp -n 50 --no-pager | journalctl | 0 | l_4_guide-262ce74908ce | -- No entries -- |
| journalctl -u myworker -f | journalctl | 0 | l_4_guide-5509620cb3bc | -- No entries -- |
| journalctl -u myworker -n 20 --no-pager | journalctl | 0 | l_4_guide-9b1aab80daf7 | -- No entries -- |
| journalctl -u myworker -n 30 --no-pager | journalctl | 0 | l_4_guide-7b4247436ec4 | -- No entries -- |
| journalctl -u nginx | journalctl | 0 | ptask_8_1 | Nov 25 09:41:00 web01 systemd[1]: Started nginx.service. / Nov 25 09:41:00 web01 systemd[1]: Stopped nginx.service. |
| journalctl -u nginx --since "1 hour ago" | journalctl | 0 | l_8_guide-eb51c08620cd | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. |
| journalctl -u nginx --since "2026-11-13 10:00:00" --until "2026-11-13 11:00:00" | journalctl | 0 | l_8_guide-927b949704f9 | -- No entries -- |
| kill -9 1234 | kill | 0 | l_4_guide-fixture-2949f053ef83 | Silent on completion |
| kill -9 3301 | kill | 0 | learn-processes-4 | Silent on completion |
| kill -CONT %2 | kill | 0 | ptask_4_2 | Silent on completion |
| kill -CONT 1234 | kill | 0 | l_4_guide-fixture-18030f2e0dfe | Silent on completion |
| kill -CONT 3120 | kill | 0 | audit-processes-stop-and-resume | Silent on completion |
| kill -KILL %3 | kill | 0 | ptask_4_2 | Silent on completion |
| kill -KILL 1234 | kill | 0 | l_4_guide-fixture-63461201a5b4 | Silent on completion |
| kill -KILL 3890 | kill | 0 | work-processes-unresponsive-worker | Silent on completion |
| kill -l | kill | 0 | l_4_guide-b21f6e9a980a, audit-processes-stop-and-resume | 1) SIGHUP   2) SIGINT   9) SIGKILL   15) SIGTERM   18) SIGCONT   19) SIGSTOP |
| kill -STOP %2 | kill | 0 | ptask_4_2 | Silent on completion |
| kill -STOP 1234 | kill | 0 | l_4_guide-fixture-f54a51f63641 | Silent on completion |
| kill -STOP 3120 | kill | 0 | audit-processes-stop-and-resume | Silent on completion |
| kill -TERM %2 | kill | 0 | ptask_4_2 | Silent on completion |
| kill -TERM 1234 | kill | 0 | l_4_guide-fixture-93ea5a3a15ac | Silent on completion |
| kill -TERM 3120 | kill | 0 | work-processes-runaway-worker, checkpoint-processes | Silent on completion |
| kill -TERM 3301 | kill | 0 | learn-processes-4 | Silent on completion |
| kill -TERM 3890 | kill | 0 | work-processes-unresponsive-worker | Silent on completion |
| kill 1234 | kill | 0 | l_4_guide-fixture-5c2213eb1e3a | Silent on completion |
| kill 3120 | kill | 0 | learn-processes-4, learn-processes-7 | Silent on completion |
| killall -TERM gzip | killall | 0 | learn-processes-4 | Silent on completion |
| last | last | 0 | audit-users-logins-and-policy | alex     pts/0        192.0.2.12       Wed Nov 25 08:00   still logged in / alex     pts/0        192.0.2.12       Tue Nov 24 08:00 - 08:27  (00:27) |
| ldd /bin/ls | ldd | 0 | learn-filesystems-6 | linux-vdso.so.1 (0x00007fff077f9000) / libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f24f8c00000) |
| less notes.txt | less | 0 | audit-commands-streams | buy milk / deploy at 5pm |
| ll notes.txt | ls | 0 | audit-commands-help | -rw-r--r-- 1 alex  alex     37 Nov 25 09:00 notes.txt |
| ln -s important.conf app.conf | ln | 0 | ptask_2_3 | Silent on completion |
| ln -s original.txt symlink.txt | ln | 0 | c1-lab-lab2, c1-lab-lab6, l_2_guide-15ba06052a1c, ptask_2_3 | Silent on completion |
| ln -s release/config current | ln | 0 | checkpoint-files | Silent on completion |
| ln -s releases/release-002 current | ln | 0 | c1-lab-lab5 | Silent on completion |
| ln -s releases/release-002 current.next | ln | 0 | c1-lab-lab5 | Silent on completion |
| ln -s releases/release-003 current.next | ln | 0 | c1-lab-lab5, l_2_guide-b48877b2ae18 | Silent on completion |
| ln -sfn releases/v2 current | ln | 0 | work-files-dangling-release | Silent on completion |
| ln original.txt hardlink.txt | ln | 0 | c1-lab-lab2, l_2_guide-fixture-b82e8cff438c, ptask_2_3, asgn_2_3 | Silent on completion |
| locate notes.txt | locate | 0 | audit-files-indexed-search | /home/alex/notes.txt |
| locate report.jpg | locate | 1 | audit-files-indexed-search | Silent on completion |
| ls | ls | 0 | work-basics-case-mismatch, learn-commands-2, learn-commands-6, learn-commands-7 | Notes.txt  notes.txt  projects |
| ls --help | ls | 0 | audit-commands-help, checkpoint-commands | Usage: ls [OPTION]... [FILE]... / List information about the FILEs. |
| ls -a | ls | 0 | learn-commands-2, guided-commands-hidden-files | .  ..  .bashrc  notes.txt  projects |
| ls -a /home/build | ls | 0 | audit-users-home-skeleton | .  ..  .bashrc  .profile |
| ls -a ~ | ls | 0 | learn-filesystems-8 | .  ..  .bashrc  .ssh  notes.txt  projects |
| ls -F / | ls | 0 | learn-filesystems-3 | bin@  boot/  dev/  etc/  home/  lib@  lib64@  lost+found/  media/  mnt/  opt/  proc/  root/  run/  sbin@  srv/  sys/  tmp/  usr/  var/ |
| ls -i report.txt | ls | 0 | l_2_guide-fixture-e7b449348ff1 | 10000 report.txt |
| ls -l | ls | 0 | learn-commands-2, l_3_guide-37db561369b3 | total 8 / -rw-r--r-- 1 alex  alex     37 Nov 25 09:00 notes.txt |
| ls -l /bin | ls | 0 | learn-filesystems-5 | lrwxrwxrwx 1 root  root      7 Nov 25 09:00 /bin -> usr/bin |
| ls -l /dev/disk/by-uuid | ls | 0 | learn-disks-8 | total 8 / lrwxrwxrwx 1 root  root     10 Nov 25 09:00 3f2c3510-53de-45f3-8c2f-316587d7d221 -> ../../sda2 |
| ls -l /dev/sd* | ls | 0 | learn-disks-1 | brw-rw---- 1 root  disk  8,  0 Nov 25 09:00 /dev/sda / brw-rw---- 1 root  disk  8,  1 Nov 25 09:00 /dev/sda1 |
| ls -l /dev/sda /dev/null | ls | 0 | learn-filesystems-10 | brw-rw---- 1 root  disk  8,  0 Nov 25 09:00 /dev/sda / crw-rw-rw- 1 root  root  1,  3 Nov 25 09:00 /dev/null |
| ls -l /etc \| head -2 | ls, head | 0 | learn-basics-3 | total 36 / -rw-r--r-- 1 root  root     53 Nov 25 09:00 group |
| ls -l /usr/bin/python3 | ls | 0 | l_8_guide-fixture-072554d0b9fe | -rwxr-xr-x 1 root  root      0 Nov 25 09:00 /usr/bin/python3 |
| ls -l app.log | ls | 0 | l_2_guide-fixture-28723a421ab9 | -rw-r--r-- 1 alex  alex      0 Nov 25 09:00 app.log |
| ls -l app.log hello.txt config.txt | ls | 0 | c1-lab-lab1 | -rw-r--r-- 1 alex  alex      0 Nov 25 09:00 app.log / -rw-r--r-- 1 alex  alex     12 Nov 25 09:00 hello.txt |
| ls -l deploy.sh | ls | 0 | l_3_guide-fixture-6ca877e1d745 | -rw-r--r-- 1 alex  alex      0 Nov 25 09:00 deploy.sh |
| ls -l project.txt | ls | 0 | l_3_guide-fixture-4612a6a01f34 | -rw-r--r-- 1 alex  alex      0 Nov 25 09:00 project.txt |
| ls -l projects/backend/config | ls | 0 | c1-lab-lab1 | total 4 / -rw-r--r-- 1 alex  alex     12 Nov 25 09:00 notes.txt |
| ls -l symlink.txt | ls | 0 | c1-lab-lab6 | lrwxrwxrwx 1 alex  alex     12 Nov 25 09:00 symlink.txt -> original.txt |
| ls -la | ls | 0 | l_2_guide-d647a481f82a | total 12 / -rw-r--r-- 1 alex  alex     49 Nov 25 09:00 .bashrc |
| ls -ld /etc /var /usr /opt | ls | 0 | c1-lab-lab4 | drwxr-xr-x 4 root  root   4096 Nov 25 09:00 /etc / drwxr-xr-x 3 root  root   4096 Nov 25 09:00 /var |
| ls -ld /home/alice /home/bob | ls | 0 | c1-lab-users | drwxr-x--- 2 alice alice  4096 Nov 25 09:00 /home/alice / drwxr-x--- 2 bob   bob    4096 Nov 25 09:00 /home/bob |
| ls -ld /home/developer1 | ls | 0 | l_1_guide-fixture-20ede1d1316a | drwxr-x--- 2 developer1 developer1  4096 Nov 25 09:00 /home/developer1 |
| ls -ld /mnt /media | ls | 0 | learn-filesystems-10 | drwxr-xr-x 2 root  root   4096 Nov 25 09:00 /mnt / drwxr-xr-x 3 root  root   4096 Nov 25 09:00 /media |
| ls -ld /proc /sys | ls | 0 | c1-lab-lab4 | drwxr-xr-x 2 root  root   4096 Nov 25 09:00 /proc / drwxr-xr-x 2 root  root   4096 Nov 25 09:00 /sys |
| ls -ld /root | ls | 0 | learn-filesystems-8 | drwx------ 2 root  root   4096 Nov 25 09:00 /root |
| ls -ld /srv/projects/webapp | ls | 0 | l_1_guide-fixture-6108fb3d44ce, l_1_guide-fixture-87e4eac96071, asgn_3_1 | drwxrws--- 2 root  developers  4096 Nov 25 09:00 /srv/projects/webapp |
| ls -ld /tmp | ls | 0 | l_3_guide-f43c47e17fbc, learn-filesystems-10 | drwxrwxrwt 2 root  root   4096 Nov 25 09:00 /tmp |
| ls -ld /var/lib/myapp | ls | 0 | l_2_guide-fixture-8f15b099ef7a, l_1_guide-fixture-1d797f86c4da, l_3_guide-fixture-168a890c79e2 | drwxr-xr-x 2 root  root   4096 Nov 25 09:00 /var/lib/myapp |
| ls -ld projects/backend/config | ls | 0 | c1-lab-lab6 | drwxr-xr-x 2 alex  alex   4096 Nov 25 09:00 projects/backend/config |
| ls -lh | ls | 0 | learn-commands-2 | total 8 / -rw-r--r-- 1 alex  alex     37 Nov 25 09:00 notes.txt |
| ls -li original.txt hardlink.txt | ls | 0 | c1-lab-lab2, ptask_2_3 | 10000 -rw-r--r-- 2 alex  alex     16 Nov 25 09:00 original.txt / 10000 -rw-r--r-- 2 alex  alex     16 Nov 25 09:00 hardlink.txt |
| ls -li original.txt hardlink.txt symlink.txt | ls | 0 | asgn_2_3 | 10000 -rw-r--r-- 2 alex  alex     16 Nov 25 09:00 original.txt / 10000 -rw-r--r-- 2 alex  alex     16 Nov 25 09:00 hardlink.txt |
| ls -R projects | ls | 0 | audit-commands-wildcards | projects: / a.log  app.py  b.log  config |
| ls ?.log > selected.txt | ls | 0 | independent-commands-two-log-names | Silent on completion |
| ls 'projects/?.log' 2>&1 | ls | 2 | audit-commands-wildcards | ls: cannot access 'projects/?.log': No such file or directory |
| ls *.log | ls | 0 | audit-files-confirm-removal | keep.log / scratch.log |
| ls / | ls | 0 | learn-filesystems-3, learn-filesystems-29, guided-filesystems-root-listing | bin  boot  dev  etc  home  lib  lib64  lost+found  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var |
| ls /bin | ls | 0 | learn-filesystems-5 | bash  cat  cp  ls  mkdir  stat |
| ls /etc/nginx | ls | 0, 2 | learn-packages-6, learn-packages-7 | nginx.conf |
| ls /mnt/data | ls | 0 | learn-filesystems-25 | underneath.txt |
| ls /sbin | ls | 0 | learn-filesystems-6 | fdisk  ip  iptables  mkfs  reboot |
| ls /sys/class/net | ls | 0 | learn-filesystems-9 | eth0  lo |
| ls /usr/local/bin | ls | 0 | learn-filesystems-6 | site-report |
| ls /var/cache/apt/archives | ls | 0 | learn-packages-7 | htop_3.2.2-1_amd64.deb  nginx_1.24.0-2ubuntu7_amd64.deb |
| ls /var/log | ls | 0 | c1-lab-lab4 | syslog |
| ls absent > report.txt 2>&1 | ls | 2 | audit-commands-streams | Silent on completion |
| ls absent 2> errors.txt | ls | 2 | audit-commands-streams | Silent on completion |
| ls approved \|\| echo NOT READY > readiness.txt | ls, echo | 0 | independent-commands-conditional-report | ls: cannot access 'approved': No such file or directory |
| ls keep.log | ls | 0 | audit-files-confirm-removal | keep.log |
| ls missing.release 2> /home/alex/deploy.err | ls | 2 | checkpoint-commands | Silent on completion |
| ls missing.release 2> deploy.err | ls | 2 | work-commands-missing-stderr | Silent on completion |
| ls projects/?.log | ls | 0 | audit-commands-wildcards | projects/a.log / projects/b.log |
| ls projects/[ab].log | ls | 0 | audit-commands-wildcards | projects/a.log / projects/b.log |
| ls scratch.log | ls | 0 | work-files-cleanup-log | scratch.log |
| ls scratch.log 2>&1 | ls | 2 | audit-files-confirm-removal | ls: cannot access 'scratch.log': No such file or directory |
| lsattr file.txt | lsattr | 0 | l_2_guide-fixture-01cb3bdd1653 | --------------e------- file.txt |
| lsattr hardlink.txt | lsattr | 0 | asgn_2_3 | --------------e------- hardlink.txt |
| lsattr important.conf | lsattr | 0 | c1-lab-lab3, l_2_guide-fixture-ba353feebd72, ptask_2_4 | --------------e------- important.conf |
| lsblk | lsblk | 0 | learn-disks-2, l_6_guide-87b72aa2944f, l_6_guide-0e59f6f22692, l_6_guide-663f51e098ea | NAME    MAJ:MIN  RM  SIZE  RO  TYPE  MOUNTPOINTS / sda     8:0      0   50G   0   disk |
| lsblk -b -o NAME,SIZE /dev/sdb > disk-bytes.txt | lsblk | 0 | work-disks-capacity-inventory, checkpoint-disks | Silent on completion |
| lsblk -bd -o NAME,SIZE /dev/sdb | lsblk | 0 | audit-disks-disk-bytes | NAME  SIZE / sdb   21474836480 |
| lsblk -d | lsblk | 0 | learn-disks-3 | NAME  MAJ:MIN  RM  SIZE  RO  TYPE  MOUNTPOINTS / sda   8:0      0   50G   0   disk |
| lsblk -d -o NAME,SIZE /dev/sdb | lsblk | 0 | audit-disks-disk-bytes | NAME  SIZE / sdb   20G |
| lsblk -f | lsblk | 0 | learn-disks-3, l_6_guide-caf64368a15f, l_6_guide-aee9b96b2bb3, l_6_guide-91afd1cf6fb1 | NAME    FSTYPE  FSVER  LABEL   UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS / sda |
| lsblk -f /dev/sda2 | lsblk | 0 | learn-disks-8 | NAME  FSTYPE  FSVER  LABEL   UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS / sda2  ext4    1.0    rootfs  3f2c3510-53de-45f3-8c2f-316587d7d |
| lsblk -f /dev/sdb1 | lsblk | 0 | learn-filesystems-11, learn-filesystems-12, learn-filesystems-13, learn-filesystems-26 | NAME  FSTYPE  FSVER  LABEL  UUID  FSAVAIL  FSUSE%  MOUNTPOINTS / sdb1 |
| lsblk -o NAME,FSTYPE,PARTUUID /dev/sdb1 | lsblk | 0 | work-disks-verify-signature | NAME  FSTYPE  PARTUUID / sdb1          76710759-e2c1-43e9-832f-c0a2211b0001 |
| lsblk -o NAME,MOUNTPOINT /dev/sda | lsblk | 0 | guided-disks-root-parent, work-disks-reject-system-disk, checkpoint-disks | NAME    MOUNTPOINT / sda |
| lsblk -o NAME,PARTUUID /dev/sdb1 | lsblk | 0 | checkpoint-disks | NAME  PARTUUID / sdb1  76710759-e2c1-43e9-832f-c0a2211b0001 |
| lsblk -o NAME,SIZE,MOUNTPOINT | lsblk | 0 | capstone-data-disk | NAME    SIZE  MOUNTPOINT / sda     50G |
| lsblk -o NAME,SIZE,MOUNTPOINT > disk-inventory.txt | lsblk | 0 | capstone-onboard-server | Silent on completion |
| lsblk -o NAME,SIZE,TYPE,FSTYPE,UUID,MOUNTPOINTS | lsblk | 0 | l_6_guide-caf64368a15f | NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS / sda      8:0    0   40G  0 disk |
| lsblk -o NAME,SIZE,TYPE,MOUNTPOINT | lsblk | 0 | learn-disks-3 | NAME    SIZE  TYPE  MOUNTPOINT / sda     50G   disk |
| lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS | lsblk | 0 | l_6_guide-05329991b90a | NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS / sda      8:0    0   40G  0 disk |
| lsblk -p | lsblk | 0 | learn-disks-1, l_6_guide-caf64368a15f | NAME         MAJ:MIN  RM  SIZE  RO  TYPE  MOUNTPOINTS / /dev/sda     8:0      0   50G   0   disk |
| lsblk -p /dev/sdb | lsblk | 0 | learn-disks-2 | NAME      MAJ:MIN  RM  SIZE  RO  TYPE  MOUNTPOINTS / /dev/sdb  8:16     0   20G   0   disk |
| lsblk /dev/nvme1n1 | lsblk | 0 | l_6_guide-e36aa4681aa0 | NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS / sda      8:0    0   40G  0 disk |
| lsblk /dev/sdb | lsblk | 0 | learn-disks-4, learn-disks-5, learn-disks-7, learn-disks-10 | NAME  MAJ:MIN  RM  SIZE  RO  TYPE  MOUNTPOINTS / sdb   8:16     0   20G   0   disk |
| man ls | man | 0 | audit-commands-help | LS(1) / NAME |
| mkdir -m 750 private-data | mkdir | 0 | l_2_guide-08079145d9a6 | Silent on completion |
| mkdir -p ~/permission-lab | mkdir | 0 | l_3_guide-b54685672214 | Silent on completion |
| mkdir -p ~/python-demo | mkdir | 0 | l_5_guide-d83f97af7bc2 | Silent on completion |
| mkdir -p projects/backend/config | mkdir | 0 | c1-lab-lab1, c1-lab-lab6, l_2_guide-cb8c96427089 | Silent on completion |
| mkdir -p release/config | mkdir | 0 | work-files-assemble-release, checkpoint-files | Silent on completion |
| mkdir company | mkdir | 0 | asgn_2_1 | Silent on completion |
| mkdir company/developers company/testers company/devops company/shared | mkdir | 0 | asgn_2_1 | Silent on completion |
| mkdir logs backups scripts | mkdir | 0 | l_2_guide-b6cfc399a874 | Silent on completion |
| mkdir node-demo | mkdir | 0 | l_5_guide-14b05039afab | Silent on completion |
| mkdir private | mkdir | 0 | audit-permissions-special-display | Silent on completion |
| mkdir private-dir | mkdir | 0 | l_3_guide-b54685672214 | Silent on completion |
| mkdir projects | mkdir | 0 | c1-lab-lab1 | Silent on completion |
| mkdir projects/backend/config | mkdir | 1 | c1-lab-lab6 | mkdir: cannot create directory 'projects/backend/config': No such file or directory |
| mkdir releases | mkdir | 0 | c1-lab-lab5 | Silent on completion |
| mkdir releases/release-002 releases/release-003 | mkdir | 0 | c1-lab-lab5 | Silent on completion |
| mv -Tf current.next current | mv | 0 | c1-lab-lab5, l_2_guide-b48877b2ae18 | Silent on completion |
| mv -v source.txt destination.txt | mv | 0 | l_2_guide-fixture-a86c2b1f942a | Silent on completion |
| mv app.log /tmp/ | mv | 0 | l_2_guide-fixture-750a0063bd70 | Silent on completion |
| mv company/devops/report-copy.txt company/devops/report-final.txt | mv | 0 | asgn_2_1 | Silent on completion |
| mv company/testers/report-copy.txt company/devops/ | mv | 0 | asgn_2_1 | Silent on completion |
| mv draft.txt release.txt | mv | 0 | guided-files-rename-document | Silent on completion |
| mv old-project new-project | mv | 0 | l_2_guide-fixture-cb955dce76aa | Silent on completion |
| mv oldname.txt newname.txt | mv | 0 | l_2_guide-fixture-3c475d68001e | Silent on completion |
| mv projects/backend/config/hello.txt projects/backend/config/notes.txt | mv | 0 | c1-lab-lab1 | Silent on completion |
| namei -l private/audit.txt | namei | 0 | audit-permissions-special-display | f: private/audit.txt / drwxr-xr-x root root / |
| newgrp team | newgrp | 0 | audit-groups-session-groups | Silent on completion |
| nginx -v | nginx | 0 | learn-packages-11, work-packages-patch-nginx | nginx version: nginx/1.24.0 (Ubuntu) |
| nice -n 10 sleep 300 & | nice | 0 | learn-processes-5 | [1] 3302 |
| nice -n 10 sleep 302 & | nice | 0 | ptask_4_3 | [3] 3003 |
| nohup sleep 300 & | nohup | 0 | learn-processes-6 | [2] 3303 / nohup: ignoring input and appending output to 'nohup.out' |
| nproc | nproc | 0 | learn-basics-2, independent-basics-cpu-memory | 4 |
| nproc --count 2>&1 | nproc | 1 | learn-basics-2 | nproc: unrecognized option '--count' / Try 'nproc --help' for more information. |
| nproc && free -h \| grep Mem | nproc, free, grep | 0 | learn-basics-2 | 4 / Mem:           7.7Gi       2.1Gi       3.0Gi        52Mi       2.6Gi       5.3Gi |
| passwd | passwd | 0 | l_1_guide-49b7c03abc17 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| pgrep -a python | pgrep | 0 | learn-processes-2 | 3120 python train.py |
| pgrep -ax python | pgrep | 0 | learn-processes-7 | 3120 python train.py |
| pgrep -ax sleep | pgrep | 0 | learn-processes-4 | 2930 sleep 90 |
| pkill -TERM -x sleep | pkill | 0 | learn-processes-4 | Silent on completion |
| printenv SHELL | printenv | 0 | work-basics-ticket-build-info, checkpoint-basics | /bin/bash |
| printenv SHELL >> os-inventory.txt | printenv | 0 | independent-basics-os-report | Silent on completion |
| printf '%s\n' '{"source":"/dev/sdb1","target":"/data","type":"ext4","team":"storage"}' > /home/alex/storage-handoff.txt | printf | 0 | capstone-data-disk | Silent on completion |
| printf '%s\n' '/dev/sdb1 prepared; root disk untouched' > /home/alex/disk-handoff.txt | printf | 0 | checkpoint-disks | Silent on completion |
| printf '%s\n' '#!/bin/bash ↵ curl -fsS http://localhost/' > /home/alex/healthcheck.sh | printf | 0 | capstone-web-server | Silent on completion |
| printf '%s\n' '<h1>LearnHub status</h1>' \| sudo tee /var/www/html/index.html | printf, tee | 0 | capstone-web-server | <h1>LearnHub status</h1> |
| printf '%s\n' 'events {} ↵ http { server { listen 80; root /var/www/html; } }' \| sudo tee /etc/nginx/nginx.conf | printf, tee | 0 | capstone-web-server | events {} / http { server { listen 80; root /var/www/html; } } |
| printf '%s\n' 'events {} ↵ http {' \| sudo tee /etc/nginx/nginx.conf | printf, tee | 0 | capstone-web-server | events {} / http { |
| printf '%s\n' 'sam ALL=(root) /usr/bin/systemctl restart nginx' \| sudo tee /etc/sudoers.d/ops-control | printf, tee | 0 | capstone-team-access | sam ALL=(root) /usr/bin/systemctl restart nginx |
| printf '%s\n' 'Storage: retired log removed; Web: conflicting listener stopped, nginx active; Access: report mode 600.' > /home/alex/incident-summary.txt | printf | 0 | capstone-incident-drill | Silent on completion |
| printf '%s\n' 'UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /data ext4 defaults 0 2' \| sudo tee -a /etc/fstab | printf, tee | 0 | work-filesystems-persistent-data, work-filesystems-repair-fstab, checkpoint-filesystems, capstone-data-disk | UUID=1b2c4709-d2f0-423f-a8c7-51659f802001 /data ext4 defaults 0 2 |
| printf '%s\n' 'Verified data volume' \| sudo tee /data/verified.txt | printf, tee | 0 | checkpoint-filesystems | Verified data volume |
| printf '%s\n' 'web01 — admin: operator — team: platform — tools: git, tree' > /home/alex/handoff.txt | printf | 0 | capstone-onboard-server | Silent on completion |
| printf '%s\n' 'web01 · Ubuntu 24.04 · alex · bash' > /home/alex/host-note.txt | printf | 0 | checkpoint-basics | Silent on completion |
| printf 'g\nn\n1\n\n+10G\np\nq\n' \| sudo fdisk /dev/sdb | printf, fdisk | 0 | learn-disks-4 | Changes will remain in memory only until you decide to write them. / Created a new GPT disklabel. |
| printf 'g\nn\n1\n\n+10G\nw\n' \| sudo fdisk /dev/sdb | printf, fdisk | 0 | learn-disks-5 | Changes will remain in memory only until you decide to write them. / Created a new GPT disklabel. |
| printf 'm\nq\n' \| sudo fdisk /dev/sdb | printf, fdisk | 0 | learn-disks-4 | Changes will remain in memory only until you decide to write them. / Command action |
| printf 'PORT=8080\n' \| cat > config.txt | printf, cat | 0 | audit-files-write-and-archive | Silent on completion |
| ps | ps | 0 | l_4_guide-753ec0da56ff | PID   TTY    TIME      CMD / 2817  pts/0  00:00:00  bash |
| ps -ef | ps | 0 | l_4_guide-6e4f2f734899 | UID   PID   PPID  C  STIME  TTY    TIME      CMD / root  1     0     0  10:00  ?      00:00:00  systemd |
| ps -ef --forest | ps | 0 | learn-processes-2, l_4_guide-749e3ea435c2 | UID   PID   PPID  C   STIME  TTY    TIME      CMD / root  1     0     0   10:00  ?      00:00:00  /sbin/init |
| ps -eo pid,ppid,%cpu,%mem,stat,cmd --sort=-%cpu \| head | ps, head | 0 | l_4_guide-1a7242968133 | PID   PPID  %CPU  %MEM  STAT  CMD / 1     0     0.0   0.0   S     systemd |
| ps -eo pid,ppid,stat,comm | ps | 0 | l_4_guide-92c70cbe1ca8 | PID   PPID  STAT  COMMAND / 1     0     S     systemd |
| ps -eo pid,ppid,user,stat,%cpu,%mem,etime,cmd | ps | 0 | l_4_guide-feceb7e59297 | PID   PPID  USER  STAT  %CPU  %MEM  ELAPSED  CMD / 1     0     root  S     0.0   0.0   00:00    systemd |
| ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu \| head | ps, head | 0 | l_4_guide-f32719260376 | PID   USER  %CPU  %MEM  CMD / 1     root  0.0   0.0   systemd |
| ps -eo pid,user,%mem,rss,cmd --sort=-%mem \| head | ps, head | 0 | l_4_guide-cb2b32e9de88 | PID   USER  %MEM  RSS  CMD / 1     root  0.0   0    systemd |
| ps -p $$ -o pid,ppid,user,stat,cmd | ps | 0 | l_4_guide-588c8c949295 | PID   PPID  USER  STAT  CMD / 2817  1     alex  S     bash |
| ps -p 1 -o pid,comm | ps | 0 | learn-services-1, guided-services-manager-pid | PID  COMMAND / 1    systemd |
| ps -p 1 -o pid,comm,args | ps | 0 | l_4_guide-11b09d9c4b0c, l_8_guide-8f6dea7fe831 | PID  COMMAND  COMMAND / 1    systemd  systemd |
| ps -p 1,2817,3120 -o pid,ppid,user,stat,comm | ps | 0 | learn-processes-1 | PID   PPID  USER  STAT  COMMAND / 1     0     root  Ss    systemd |
| ps -p 2321 | ps | 1 | learn-processes-4 | PID  TTY  TIME  CMD |
| ps -p 2817 -o pid,ppid,user,stat,comm | ps | 0 | learn-processes-1 | PID   PPID  USER  STAT  COMMAND / 2817  1     alex  Ss    bash |
| ps -p 3010 -o pid,comm | ps | 0 | audit-packages-active-lock | PID   COMMAND / 3010  apt |
| ps -p 3120 | ps | 1 | learn-processes-4, learn-processes-7 | PID  TTY  TIME  CMD |
| ps -p 3120 -o pid,comm | ps | 0 | audit-processes-stop-and-resume, work-processes-runaway-worker | PID   COMMAND / 3120  python |
| ps -p 3120 -o pid,ni > worker-ni.txt | ps | 0 | checkpoint-processes | Silent on completion |
| ps -p 3120 -o pid,ni,%cpu,comm | ps | 0 | learn-processes-7 | PID   NI  %CPU  COMMAND / 3120  10  92.0  python |
| ps -p 3120 -o pid,ni,comm | ps | 0 | work-processes-batch-weight | PID   NI  COMMAND / 3120  10  python |
| ps -p 3120 -o pid,ppid,comm | ps | 0 | guided-processes-parent-column | PID   PPID  COMMAND / 3120  2817  python |
| ps -p 3120 -o pid,ppid,user,stat,comm | ps | 0 | learn-processes-1 | PID   PPID  USER  STAT  COMMAND / 3120  2817  alex  R     python |
| ps -p 3301 | ps | 1 | learn-processes-4 | PID  TTY  TIME  CMD |
| ps -p 3301 -o pid,ni,pri,comm | ps | 0 | learn-processes-5 | PID   NI  PRI  COMMAND / 3301  15  4    bash |
| ps -p 3301 -o pid,stat,comm | ps | 0 | learn-processes-4 | PID   STAT  COMMAND / 3301  S     bash |
| ps -p 3302 -o pid,comm | ps | 0 | audit-processes-background-pid | PID   COMMAND / 3302  sleep |
| ps -p 3302 -o pid,ni,comm | ps | 0 | learn-processes-5 | PID   NI  COMMAND / 3302  10  sleep |
| ps -p 3890 -o pid,comm | ps | 0 | work-processes-unresponsive-worker | PID   COMMAND / 3890  hung-worker |
| ps -p 3891 -o pid,stat,comm | ps | 0 | checkpoint-processes | PID   STAT  COMMAND / 3891  Z     report-worker |
| ps aux | ps | 0 | learn-processes-2, l_4_guide-39c8653902c6, ptask_4_1, ptask_4_3 | USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND / root  1     0.0   0.0   0       0       ?      Ss    10:00  0:00  /sbin/init |
| ps aux --sort=-%cpu | ps | 0 | learn-processes-2, checkpoint-processes | USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND / alex  3120  92.0  6.1   724000  511705  pts/0  R     10:00  0:00  python train.py |
| pwd | pwd | 0 | learn-commands-2, learn-commands-6, learn-commands-7, audit-commands-paths | /home/alex |
| readlink -f /dev/disk/by-id/virtio-learnhub-sdb | readlink | 0 | audit-disks-disk-bytes | /dev/sdb |
| readlink /dev/disk/by-uuid/3f2c3510-53de-45f3-8c2f-316587d7d221 | readlink | 0 | learn-disks-8 | ../../sda2 |
| readlink /etc/systemd/system/multi-user.target.wants/nginx.service | readlink | 0 | learn-services-6 | /lib/systemd/system/nginx.service |
| readlink app.conf | readlink | 0 | ptask_2_3 | important.conf |
| readlink current | readlink | 0 | c1-lab-lab5 | releases/release-003 |
| readlink symlink.txt | readlink | 0 | c1-lab-lab2, c1-lab-lab6, asgn_2_3 | original.txt |
| renice -n 10 -p 1234 | renice | 0 | l_4_guide-fixture-df0b53d4b440 | 1234 (process ID) old priority 0, new priority 10 |
| renice -n 10 -p 3120 | renice | 0 | learn-processes-7, work-processes-batch-weight, work-processes-runaway-worker, checkpoint-processes | 3120 (process ID) old priority 0, new priority 10 |
| renice -n 15 -p 3003 | renice | 0 | ptask_4_3 | 3003 (process ID) old priority 10, new priority 15 |
| renice -n 15 -p 3301 | renice | 0 | learn-processes-5 | 3301 (process ID) old priority 0, new priority 15 |
| rm -r directory-name | rm | 0 | l_2_guide-fixture-998babdbd668 | Silent on completion |
| rm -rf directory-name | rm | 0 | l_2_guide-9f745eaf6fa9 | Silent on completion |
| rm app.log | rm | 0 | c1-lab-lab1 | Silent on completion |
| rm company/shared/file3.txt | rm | 0 | asgn_2_1 | Silent on completion |
| rm file.txt | rm | 0 | l_2_guide-fixture-29db916d5132 | Silent on completion |
| rm file1.txt file2.txt | rm | 0 | l_2_guide-fixture-0754942d6861 | Silent on completion |
| rm hardlink.txt | rm | 1 | asgn_2_3 | rm: cannot remove 'hardlink.txt': Operation not permitted |
| rm important.conf | rm | 1 | c1-lab-lab3, ptask_2_4 | rm: cannot remove 'important.conf': Operation not permitted |
| rm original.txt | rm | 0 | c1-lab-lab2, ptask_2_3, asgn_2_3 | Silent on completion |
| rm scratch.log | rm | 0 | work-files-cleanup-log, checkpoint-files | Silent on completion |
| rmdir empty-directory | rmdir | 0 | l_2_guide-fixture-7b2c04fdf408 | Silent on completion |
| rpm -qa | rpm | 0 | audit-packages-rpm-inventory | bash-5.1.8-9.el9.x86_64 / coreutils-8.32-36.el9.x86_64 |
| rpm -qf /usr/bin/bash | rpm | 0 | work-packages-rpm-owner | bash-5.1.8-9.el9.x86_64 |
| rpm -qf /usr/sbin/nginx | rpm | 0 | learn-packages-8 | nginx-1.24.0-4.el9.x86_64 |
| rpm -qi nginx | rpm | 0 | learn-packages-9 | Name        : nginx / Version     : 1.24.0 |
| rpm -ql nginx | rpm | 0 | learn-packages-9 | /usr/sbin/nginx / /etc/nginx/nginx.conf |
| rsync -av /srv/myapp/ /backup/myapp/ | rsync | 0 | l_2_guide-fixture-dabf024f3c73 | Silent on completion |
| setfacl -m m::--- report.txt | setfacl | 0 | audit-permissions-acl-mask | Silent on completion |
| setfacl -m u:reader:r-- report.txt | setfacl | 0 | audit-permissions-acl-mask | Silent on completion |
| sleep 300 | sleep | 0 | l_4_guide-985e4a82da00 | Silent on completion |
| sleep 300 & | sleep | 0 | learn-processes-6, l_4_guide-ed9464808e92, ptask_4_2, ptask_4_3 | [1] 3302 |
| sleep 301 & | sleep | 0 | ptask_4_2, ptask_4_3 | [2] 3002 |
| sleep 302 & | sleep | 0 | ptask_4_2 | [3] 3003 |
| sleep 303 & | sleep | 0 | ptask_4_2 | [4] 3004 |
| sleep 304 & | sleep | 0 | ptask_4_2 | [5] 3005 |
| sleep 600 & | sleep | 0 | l_4_guide-33676fbcd417 | [1] 3001 |
| stat -c '%a %A' /srv/projects/webapp | stat | 0 | asgn_3_1 | 2770 drwxrws--- |
| stat -c '%a %n' . | stat | 0 | l_3_guide-cd079cda45ae | 755 . |
| stat -c '%a %n' private.txt private-dir | stat | 0 | l_3_guide-b54685672214 | 600 private.txt / 700 private-dir |
| stat -c "%A %a" marker | stat | 0 | audit-permissions-special-display | -rw-r-S--- 2640 |
| stat -c "%A %a" notes.txt | stat | 0 | guided-permissions-mode-readout | -rw-r--r-- 644 |
| stat -c "%A %a" private | stat | 0 | audit-permissions-special-display | drwx-----T 1700 |
| stat -c "%A" /usr/bin/passwd | stat | 0 | checkpoint-permissions | -rwsr-xr-x |
| stat -c "%a" notes-copy.txt | stat | 0 | audit-files-copy-metadata | 640 |
| stat -c "%G" team.txt | stat | 0 | audit-groups-session-groups | team |
| stat -c "%n" /etc/hostname /var/log/service.log | stat | 0 | guided-filesystems-configuration-vs-data | /etc/hostname / /var/log/service.log |
| stat /home/alex/notes.txt | stat | 0 | learn-filesystems-1 | File: /home/alex/notes.txt /   Size: 37    Inode: 10000 |
| stat app.log | stat | 0 | l_2_guide-fixture-cf699ff609c3 | File: app.log /   Size: 0    Inode: 10000 |
| stat config.txt | stat | 0 | c1-lab-lab1 | File: config.txt /   Size: 49    Inode: 10000 |
| stat file.txt | stat | 0 | l_2_guide-fixture-d6bf696cd826 | File: file.txt /   Size: 0    Inode: 10000 |
| stat project.txt | stat | 0 | l_3_guide-fixture-3e62a8ec40d1 | File: project.txt /   Size: 0    Inode: 10000 |
| stat report.txt | stat | 0 | l_2_guide-fixture-fac8d675cbee | File: report.txt /   Size: 0    Inode: 10000 |
| strace -e trace=getdents64 ls /etc | strace | 0 | guided-basics-syscall-trace | group  gshadow  hostname  login.defs  os-release  passwd  shadow  skel  sudoers / getdents64(3, /* 11 entries */, 32768) = 288 |
| strace -e trace=openat,getdents64,write ls /etc 2>&1 | strace | 0 | audit-basics-trace | group  gshadow  hostname  login.defs  os-release  passwd  shadow  skel  sudoers / openat(AT_FDCWD, "/etc", O_RDONLY\|O_NONBLOCK\|O_CLOEXEC\|O_DIRECTORY) = 3 |
| sudo -l | sudo | 0 | audit-users-logins-and-policy | User alex may run the following commands on web01: /     (ALL : ALL) ALL |
| sudo -u admin1 sudo -l | sudo | 0 | asgn_1_2 | User admin1 may run the following commands on web01: /     (ALL : ALL) ALL |
| sudo -u alice id | id | 0 | c1-lab-groups | uid=1001(alice) gid=1001(alice) groups=1001(alice),1003(developers) |
| sudo -u bob ls -ld /srv/projects/webapp | ls | 0 | c1-lab-groups | drwxrws--- 2 root  developers  4096 Nov 25 09:00 /srv/projects/webapp |
| sudo -u dev2 cat /srv/projects/webapp/report.txt | cat | 0 | asgn_3_1 | Silent on completion |
| sudo -u dev2 touch /srv/projects/webapp/report.txt | touch | 0 | asgn_3_1 | Silent on completion |
| sudo -u priya touch /srv/projects/ready.txt | touch | 0 | checkpoint-groups | Silent on completion |
| sudo -u priya whoami | whoami | 0 | guided-users-single-command-as | priya |
| sudo -u reader cat report.txt | cat | 0 | audit-permissions-acl-mask | reviewed |
| sudo -u reader cat report.txt 2>&1 | cat | 1 | audit-permissions-acl-mask | cat: report.txt: Permission denied |
| sudo -u sam bash -c 'sudo -l' | bash | 0 | capstone-team-access | (root) /usr/bin/systemctl restart nginx |
| sudo -u sam bash -c 'sudo systemctl restart nginx' | bash | 0 | capstone-team-access | Silent on completion |
| sudo -u sam bash -c 'sudo systemctl stop nginx' | bash | 1 | capstone-team-access | Sorry, user sam is not allowed to execute that command as root. |
| sudo -u tester1 cat /srv/projects/webapp/report.txt | cat | 1 | asgn_3_1 | cat: /srv/projects/webapp/report.txt: Permission denied |
| sudo apt --fix-broken install | apt | 0 | l_5_guide-4d262103025b | 0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded. |
| sudo apt -f install | apt | 0 | learn-packages-10 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt autoclean | apt | 0 | learn-packages-7, l_5_guide-e108a587e500 | Reading package lists... Done |
| sudo apt autoremove | apt | 0 | l_5_guide-599e2947fe3f | 0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded. |
| sudo apt clean | apt | 0 | learn-packages-7, l_5_guide-d6fde8a4f4a4 | Silent on completion |
| sudo apt full-upgrade | apt | 0 | l_5_guide-d69fb511a824 | 0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded. |
| sudo apt full-upgrade -y | apt | 0 | learn-packages-3 | The following packages have been kept back: /   curl |
| sudo apt install -y htop | apt | 0 | learn-packages-4 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install -y nginx | apt | 0 | learn-packages-11, l_5_guide-7438e98a6c5f | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install -y python3 | apt | 0 | l_8_guide-0f9e09b1e853 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install git curl wget | apt | 0 | l_5_guide-a86f4d348260 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install git curl wget htop | apt | 0 | asgn_5_1 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install git tree | apt | 0 | capstone-onboard-server, work-packages-baseline-tools, checkpoint-packages | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install htop | apt | 0 | l_4_guide-be534e77eb43 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install nginx | apt | 0 | learn-basics-5, ptask_8_1, asgn_8_1, capstone-web-server | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install nginx git python3 curl wget htop tree | apt | 0 | ptask_5_1 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt install nginx=1.24.0-2ubuntu7 | apt | 0 | learn-packages-5 | Reading package lists... Done / Building dependency tree... Done |
| sudo apt purge -y nginx && sudo apt autoremove -y | apt | 0 | learn-packages-11 | Removing nginx (1.24.0-2ubuntu7) ... / 0 upgraded, 0 newly installed, 1 to remove and 0 not upgraded. |
| sudo apt purge nginx | apt | 0 | l_5_guide-985dabbefe13 | 0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded. |
| sudo apt purge nginx nginx-common | apt | 0 | learn-packages-7, work-packages-config-left | Removing nginx-common (1.24.0-2ubuntu7) ... / Purging configuration files for nginx-common (1.24.0-2ubuntu7) ... |
| sudo apt remove htop | apt | 0 | asgn_5_1 | Removing htop (1.0-1) ... / 0 upgraded, 0 newly installed, 1 to remove and 0 not upgraded. |
| sudo apt remove nginx | apt | 0 | learn-packages-6, l_5_guide-8149dea5506e | Removing nginx (1.24.0-2ubuntu7) ... / 0 upgraded, 0 newly installed, 1 to remove and 0 not upgraded. |
| sudo apt update | apt | 0 | capstone-onboard-server, l_1_guide-c0f709dd29b3, l_4_guide-be534e77eb43, l_8_guide-0f9e09b1e853 | Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease / Get:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB] |
| sudo apt update 2>&1 | apt | 100 | audit-packages-active-lock | E: Could not get lock /var/lib/apt/lists/lock. It is held by process 3010 (apt) |
| sudo apt upgrade | apt | 0 | l_5_guide-d0b988022503, asgn_5_1 | 0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded. |
| sudo apt upgrade -y | apt | 0 | learn-packages-3, work-packages-held-upgrade, work-packages-patch-nginx, checkpoint-packages | The following packages have been kept back: /   curl lab-agent |
| sudo apt-mark hold curl | apt-mark | 0 | learn-packages-3, work-packages-held-upgrade, checkpoint-packages | curl set on hold. |
| sudo blkid -o list | blkid | 0 | learn-disks-9 | device     fs_type  label   mount point    UUID / /dev/sda1  vfat     BOOT    /boot          C1A2-B3C4 |
| sudo blkid -s PARTUUID -o value /dev/sdb1 | blkid | 0 | learn-disks-9 | 76710759-e2c1-43e9-832f-c0a2211b0001 |
| sudo blkid -s TYPE -o value /dev/sdb1 | blkid | 2 | learn-disks-9, learn-disks-10 | Silent on completion |
| sudo blkid -s UUID -o value /dev/sda2 | blkid | 0 | learn-disks-8 | 3f2c3510-53de-45f3-8c2f-316587d7d221 |
| sudo blkid -s UUID -o value /dev/sdb1 | blkid | 0 | learn-filesystems-11, learn-filesystems-21, learn-filesystems-29 | 1b2c4709-d2f0-423f-a8c7-51659f802001 |
| sudo blkid /dev/sda2 | blkid | 0 | audit-filesystems-ext-metadata | /dev/sda2: LABEL="rootfs" UUID="3f2c3510-53de-45f3-8c2f-316587d7d221" BLOCK_SIZE="4096" TYPE="ext4" PARTUUID="6ff4f895-5a0e-452e-8b4a-95807a6e0002" |
| sudo blkid /dev/sdb1 | blkid | 2, 0 | learn-disks-4, learn-disks-6, learn-disks-9, learn-disks-10 | /dev/sdb1: PARTLABEL="primary" PARTUUID="76710759-e2c1-43e9-832f-c0a2211b0001" |
| sudo blkid /dev/sdb2 | blkid | 2 | learn-disks-7 | Silent on completion |
| sudo cat /etc/shadow | cat | 0 | asgn_1_2 | root:!:20780:0:99999:7::: / alex:$simulated$:20780:0:99999:7::: |
| sudo chage  -m 1  -M 90  -W 14  -I 14  alice | chage | 0 | l_1_guide-fixture-bdbfa7d03b03 | Silent on completion |
| sudo chage -d 0 alice | chage | 0 | l_1_guide-fixture-e5b68d344f28 | Silent on completion |
| sudo chage -E 2027-12-31 alice | chage | 0 | ptask_1_2 | Silent on completion |
| sudo chage -E 2027-12-31 developer1 | chage | 0 | asgn_1_2 | Silent on completion |
| sudo chage -l alice | chage | 0 | c1-lab-passwords, l_1_guide-fixture-bad44912c99e, ptask_1_2 | Last password change		: Nov 22, 2026 / Account expires			: never |
| sudo chage -l developer1 | chage | 0 | l_1_guide-fixture-c55ebc9a8352, asgn_1_2 | Last password change		: Nov 22, 2026 / Account expires			: never |
| sudo chage -l priya | chage | 0 | independent-users-expire-interactive-login, work-users-aging-policy, checkpoint-users | Last password change		: Nov 22, 2026 / Account expires			: 2026-12-15 |
| sudo chage -m 1 -M 90 -W 14 -I 14 alice | chage | 0 | c1-lab-passwords | Silent on completion |
| sudo chage -m 1 -M 90 developer1 | chage | 0 | asgn_1_2 | Silent on completion |
| sudo chage -M 90 -W 14 priya | chage | 0 | work-users-aging-policy, checkpoint-users | Silent on completion |
| sudo chage -M 90 alice | chage | 0 | ptask_1_2 | Silent on completion |
| sudo chattr -a audit.log | chattr | 0 | c1-lab-lab3, l_2_guide-fixture-2a252e92aa3f | Silent on completion |
| sudo chattr -i hardlink.txt | chattr | 0 | asgn_2_3 | Silent on completion |
| sudo chattr -i important.conf | chattr | 0 | c1-lab-lab3, l_2_guide-fixture-b3eb4fc73141, ptask_2_4 | Silent on completion |
| sudo chattr +a audit.log | chattr | 0 | c1-lab-lab3, l_2_guide-fixture-315d9bd334de | Silent on completion |
| sudo chattr +i hardlink.txt | chattr | 0 | asgn_2_3 | Silent on completion |
| sudo chattr +i important.conf | chattr | 0 | c1-lab-lab3, l_2_guide-fixture-78dba270856c, ptask_2_4 | Silent on completion |
| sudo chgrp -R developers /srv/team-project | chgrp | 0 | l_3_guide-fixture-49695ff64626 | Silent on completion |
| sudo chgrp dev /srv/projects | chgrp | 0 | work-groups-team-workspace, checkpoint-groups | Silent on completion |
| sudo chgrp developers /srv/projects/webapp | chgrp | 0 | asgn_3_1 | Silent on completion |
| sudo chgrp developers project.txt | chgrp | 0 | l_3_guide-fixture-6f07ac0d10f7 | Silent on completion |
| sudo chgrp storage /data/team | chgrp | 0 | capstone-data-disk | Silent on completion |
| sudo chmod 1777 /srv/drop | chmod | 0 | work-permissions-sticky-drop, checkpoint-permissions | Silent on completion |
| sudo chmod 2770 /data/team | chmod | 0 | capstone-data-disk | Silent on completion |
| sudo chmod 2770 /srv/dev | chmod | 0 | capstone-team-access | Silent on completion |
| sudo chmod 2770 /srv/devteam | chmod | 0 | l_3_guide-e90b44860144 | Silent on completion |
| sudo chmod 2770 /srv/ops | chmod | 0 | capstone-team-access | Silent on completion |
| sudo chmod 2770 /srv/projects | chmod | 0 | work-groups-team-workspace, work-groups-broken-shared-access, checkpoint-groups | Silent on completion |
| sudo chmod 2770 /srv/projects/webapp | chmod | 0 | l_1_guide-9d723d0c2897, c1-lab-groups, asgn_3_1 | Silent on completion |
| sudo chmod 2770 /srv/shared | chmod | 0 | l_3_guide-6c79deae4a4d | Silent on completion |
| sudo chmod 440 /etc/sudoers.d/ops-control | chmod | 0 | capstone-team-access | Silent on completion |
| sudo chmod 600 /opt/myapp/config.env | chmod | 0 | work-services-least-privilege-app | Silent on completion |
| sudo chmod 644 /var/www/html/index.html | chmod | 0 | capstone-web-server | Silent on completion |
| sudo chmod 700 /home/operator/.ssh | chmod | 0 | capstone-onboard-server | Silent on completion |
| sudo chmod 750 /opt/myapp | chmod | 0 | checkpoint-users | Silent on completion |
| sudo chmod 755 /opt/myapp | chmod | 0 | l_8_guide-92315f8be0d5 | Silent on completion |
| sudo chmod g+w /srv/projects/webapp | chmod | 0 | asgn_3_1 | Silent on completion |
| sudo chown -R deploy:deploy /srv/myapp | chown | 0 | l_3_guide-fixture-b744b3cce882 | Silent on completion |
| sudo chown :developers report.txt | chown | 0 | l_3_guide-fixture-af54017b01f7 | Silent on completion |
| sudo chown alice report.txt | chown | 0 | l_3_guide-fixture-390b9979b628 | Silent on completion |
| sudo chown alice:developers report.txt | chown | 0 | l_3_guide-fixture-80ae78a0e259 | Silent on completion |
| sudo chown appsvc:appsvc /opt/myapp | chown | 0 | checkpoint-users, work-services-least-privilege-app | Silent on completion |
| sudo chown appsvc:appsvc /opt/myapp/config.env | chown | 0 | work-services-least-privilege-app | Silent on completion |
| sudo chown dev1 /srv/projects/webapp | chown | 0 | asgn_3_1 | Silent on completion |
| sudo chown operator:operator /home/operator/.ssh | chown | 0 | capstone-onboard-server | Silent on completion |
| sudo chown priya:dev /srv/projects/README | chown | 0 | independent-permissions-handoff-ownership | Silent on completion |
| sudo chown root:dev /srv/dev | chown | 0 | capstone-team-access | Silent on completion |
| sudo chown root:developers /srv/projects/webapp | chown | 0 | l_1_guide-fixture-37ec57b89fe8, c1-lab-groups | Silent on completion |
| sudo chown root:ops /srv/ops | chown | 0 | capstone-team-access | Silent on completion |
| sudo chown root:root /opt/myapp | chown | 0 | l_8_guide-92315f8be0d5 | Silent on completion |
| sudo cp /etc/fstab /etc/fstab.bak | cp | 0 | learn-filesystems-21, learn-filesystems-22, learn-filesystems-29, work-filesystems-repair-fstab | Silent on completion |
| sudo cp /etc/fstab.bak /etc/fstab | cp | 0 | learn-filesystems-22 | Silent on completion |
| sudo cp appsvc.service /etc/systemd/system/myapp.service | cp | 0 | work-services-least-privilege-app | Silent on completion |
| sudo cp myapp.service /etc/systemd/system/myapp.service | cp | 0 | learn-services-10, learn-services-11, work-services-app-unit | Silent on completion |
| sudo dmesg \| grep '\[sdb\]' | dmesg, grep | 0 | audit-disks-attach-evidence | [    2.020000] sd 1:0:0:0: [sdb] 41943040 512-byte logical blocks |
| sudo dnf install -y nginx | dnf | 0 | learn-packages-8 | Installed: /   nginx-filesystem-1.24.0-4.el9.noarch |
| sudo dnf install -y nginx-filesystem | dnf | 0 | learn-packages-9 | Installed: /   nginx-filesystem-1.24.0-4.el9.noarch |
| sudo dpkg -i /tmp/nginx.deb | dpkg | 1 | learn-packages-10 | Unpacking nginx (1.24.0-2ubuntu7) ... / dpkg: dependency problems prevent configuration of nginx: |
| sudo du -ah /var/log | du | 0 | work-filesystems-var-full, work-filesystems-three-command-disk-triage, capstone-incident-drill | 24M	/var/log/syslog / 46G	/var/log/retired.log |
| sudo du -ah /var/log > log-usage.txt | du | 0 | independent-filesystems-du-report | Silent on completion |
| sudo du -h --max-depth=1 /var/log | du | 0 | l_6_guide-47cdd577820c | 8K	/var/log |
| sudo du -sh /data/team > team-usage.txt | du | 0 | capstone-data-disk | Silent on completion |
| sudo du -sh /mnt/data | du | 0 | learn-filesystems-30 | 12K	/mnt/data |
| sudo du -sh /var/log | du | 0 | l_6_guide-302b8ac02aed | 8K	/var/log |
| sudo du -x -h --max-depth=1 /var \| sort -h | du, sort | 0 | l_6_guide-3411bbfcbf90 | 12K	/var / 8K	/var/log |
| sudo du -xh --max-depth=1 / \| sort -h | du, sort | 0 | learn-filesystems-18 | 4K	/lost+found / 4K	/mnt |
| sudo du -xhd1 /var | du | 0 | l_2_guide-10a819147f23 | 8K	/var/log / 12K	/var |
| sudo e2fsck -f -n /dev/sdb1 | e2fsck | 0 | learn-filesystems-26, learn-filesystems-27 | Pass 1: Checking inodes, blocks, and sizes / Pass 2: Checking directory structure |
| sudo fdisk -l /dev/nvme1n1 | recorded fixture or parser action | 0 | guided-disks-fdisk | Disk /dev/nvme1n1: 20 GiB / Disklabel type: gpt |
| sudo fdisk -l /dev/sdb | fdisk | 0 | learn-disks-4, learn-disks-5, learn-disks-10, work-disks-reject-system-disk | Disk /dev/sdb: 20 GiB, 21474836480 bytes, 41943040 sectors / Units: sectors of 1 * 512 = 512 bytes |
| sudo fdisk -l /dev/sdb > geometry.txt | fdisk | 0 | independent-disks-partition-preview | Silent on completion |
| sudo find /srv -xdev -uid 1500 -print | find | 0 | l_1_guide-1487360391dc | Silent on completion |
| sudo findmnt --verify | findmnt | 0 | l_6_guide-cf0c999e4f72, work-filesystems-persistent-data, work-filesystems-repair-fstab, checkpoint-filesystems | TARGET SOURCE    FSTYPE OPTIONS / /      /dev/sda1 ext4   rw,relatime |
| sudo fsck -n /dev/sdb1 | fsck | 0, 4, 8 | learn-filesystems-26, learn-filesystems-27, learn-filesystems-28, learn-filesystems-29 | data: clean, 2/1310654 files (0.0% non-contiguous), 4098/5242619 blocks |
| sudo fsck -y /dev/sdb1 | fsck | 1 | learn-filesystems-27 | Pass 1: Checking inodes, blocks, and sizes / Pass 2: Checking directory structure |
| sudo fuser -vm /mnt/data | fuser | 0 | learn-filesystems-24 | /mnt/data: 812(sshd) |
| sudo gpasswd -d alice developers | gpasswd | 0 | l_1_guide-fixture-29b61c828e3f | Removing user alice from group developers |
| sudo groupadd -g 2201 team | groupadd | 0 | audit-groups-session-groups | Silent on completion |
| sudo groupadd -g 2300 dev | groupadd | 0 | checkpoint-groups, capstone-team-access | Silent on completion |
| sudo groupadd -g 2300 platform | groupadd | 0 | capstone-onboard-server | Silent on completion |
| sudo groupadd -g 2301 ops | groupadd | 0 | capstone-team-access | Silent on completion |
| sudo groupadd -g 2450 storage | groupadd | 0 | capstone-data-disk | Silent on completion |
| sudo groupadd -g 2500 devops | groupadd | 0 | l_1_guide-a4145c442407 | Silent on completion |
| sudo groupadd administrators | groupadd | 0 | ptask_1_1 | Silent on completion |
| sudo groupadd admins | groupadd | 0 | asgn_1_1 | Silent on completion |
| sudo groupadd builders | groupadd | 0 | audit-users-home-skeleton | Silent on completion |
| sudo groupadd developers | groupadd | 0 | ptask_1_1, asgn_1_1, c1-lab-groups, l_1_guide-d4895ca38304 | Silent on completion |
| sudo groupadd support | groupadd | 0 | ptask_1_1 | Silent on completion |
| sudo groupadd testers | groupadd | 0 | ptask_1_1, asgn_1_1 | Silent on completion |
| sudo groupdel docker | groupdel | 0 | independent-groups-retire-group | Silent on completion |
| sudo groupdel engineering | groupdel | 0 | l_1_guide-fixture-382998440659 | Silent on completion |
| sudo groupmod -n engineering dev | groupmod | 0 | guided-groups-rename-group | Silent on completion |
| sudo groupmod -n engineering developers | groupmod | 0 | l_1_guide-fixture-4a5454bebe8e | Silent on completion |
| sudo hostnamectl set-hostname web01 | hostnamectl | 0 | capstone-onboard-server | Silent on completion |
| sudo id -u | id | 0 | audit-basics-identity | 0 |
| sudo install -d  -o myapp  -g myapp  -m 750  /var/lib/myapp | install | 0 | l_1_guide-fixture-820a39e0bf8a | Silent on completion |
| sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh | install | 0 | l_1_guide-fixture-2b6c4f113bad | Silent on completion |
| sudo install -d -m 750 -o root -g root /srv/myapp | install | 0 | l_2_guide-0c3a829f4fb3 | Silent on completion |
| sudo install -d -m 755 -o root -g root /opt/myworker | install | 0 | l_4_guide-43362a01b6a3 | Silent on completion |
| sudo install -d -o appsvc -g appsvc -m 750 /var/lib/myapp | install | 0 | l_3_guide-fixture-7dc3501d1f5e | Silent on completion |
| sudo install -d -o deploy -g deploy -m 750 /srv/myapp/releases | install | 0 | l_3_guide-fixture-47ca41130a36 | Silent on completion |
| sudo install -d -o root -g appsvc -m 750 /etc/myapp | install | 0 | l_3_guide-fixture-b048e63d6860 | Silent on completion |
| sudo journalctl -b -u myapp | journalctl | 0 | l_8_guide-51fb59b01d51 | -- No entries -- |
| sudo journalctl -k --since "1 hour ago" | journalctl | 0 | l_8_guide-367e84c20f45 | -- No entries -- |
| sudo journalctl -k -n 100 --no-pager | journalctl | 0 | l_6_guide-09f93fe8ae72 | -- No entries -- |
| sudo journalctl -u myapp --since "1 hour ago" | journalctl | 0 | l_8_guide-367e84c20f45 | -- No entries -- |
| sudo journalctl -u myapp -f | journalctl | 0 | l_8_guide-60cb316ebe0b | -- No entries -- |
| sudo journalctl -u myapp -n 100 --no-pager | journalctl | 0 | l_8_guide-af9def2062f5, l_8_guide-1eb4f4faeda6 | -- No entries -- |
| sudo journalctl -u myapp -n 30 --no-pager | journalctl | 0 | l_8_guide-d69dfbedcb67 | -- No entries -- |
| sudo journalctl -u myapp -n 40 --no-pager | journalctl | 0 | l_8_guide-b30f0fb95752 | -- No entries -- |
| sudo journalctl -u nginx --since "10 min ago" -p err -b -o short-iso | journalctl | 0 | learn-services-8 | 2026-11-25T09:34:01+00:00 web01 nginx[720]: bind() to 0.0.0.0:80 failed (98: Address already in use) / 2026-11-25T09:34:02+00:00 web01 systemd[1]: Failed to sta |
| sudo journalctl -u nginx -b --no-pager | journalctl | 0 | learn-services-9 | Nov 25 09:12:00 web01 systemd[1]: Reloaded nginx.service. / Nov 25 09:34:00 web01 systemd[1]: Starting nginx.service - A high performance web server... |
| sudo journalctl -u nginx -b -1 | journalctl | 0 | learn-services-9 | Nov 24 18:44:00 web01 systemd[1]: Stopped nginx.service. |
| sudo journalctl -u nginx -n 10 | journalctl | 0 | learn-services-8 | Nov 24 18:44:00 web01 systemd[1]: Stopped nginx.service. / Nov 25 09:12:00 web01 systemd[1]: Reloaded nginx.service. |
| sudo journalctl -u nginx -n 20 | journalctl | 0 | learn-services-12 | Nov 24 18:44:00 web01 systemd[1]: Stopped nginx.service. / Nov 25 09:12:00 web01 systemd[1]: Reloaded nginx.service. |
| sudo journalctl -u nginx -n 4 | journalctl | 0 | work-services-port-in-use, work-services-on-call-journal, checkpoint-services, capstone-incident-drill | Nov 25 09:12:00 web01 systemd[1]: Reloaded nginx.service. / Nov 25 09:34:00 web01 systemd[1]: Starting nginx.service - A high performance web server... |
| sudo journalctl -u nginx -n 5 | journalctl | 0 | independent-services-safe-reload, capstone-web-server | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. / Nov 25 09:41:00 web01 systemd[1]: Reloaded nginx.service. |
| sudo journalctl -u nginx -p err -b --no-pager | journalctl | 0 | learn-services-8 | Nov 25 09:34:01 web01 nginx[720]: bind() to 0.0.0.0:80 failed (98: Address already in use) / Nov 25 09:34:02 web01 systemd[1]: Failed to start nginx.service - A |
| sudo journalctl -u nginx.service | journalctl | 0 | l_8_guide-58f90efc3da9 | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. |
| sudo journalctl -u nginx.service -f | journalctl | 0 | l_8_guide-02ea0750fd35 | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. |
| sudo journalctl -u nginx.service -n 50 | journalctl | 0 | l_8_guide-26d987f7fcb7 | Nov 25 09:00:00 web01 systemd[1]: Started nginx.service. |
| sudo journalctl -u ssh -u sshd --since "30 minutes ago" | journalctl | 0 | l_1_guide-725f17da7a86 | -- No entries -- |
| sudo kill -TERM 4501 | kill | 0 | work-users-offboard-priya | Silent on completion |
| sudo kill 812 | kill | 0 | learn-filesystems-24 | Silent on completion |
| sudo ls /mnt/data/lost+found | ls | 0 | learn-filesystems-27 | #12 |
| sudo lsof +f -- /mnt/data | lsof | 0 | learn-filesystems-23 | COMMAND  PID   USER  FD   NAME / bash     2817  root  cwd  /mnt/data |
| sudo lsof +L1 | lsof | 0 | learn-filesystems-19, work-filesystems-three-command-disk-triage | COMMAND  PID   USER  FD  NAME / bash     2817  root  3r  /var/log/rotated.log (deleted) |
| sudo mkdir -p /data | mkdir | 0 | l_6_guide-7ae4d88e3b7e, l_6_guide-3168ef967410, work-filesystems-persistent-data, checkpoint-filesystems | Silent on completion |
| sudo mkdir -p /etc/sudoers.d | mkdir | 0 | capstone-team-access | Silent on completion |
| sudo mkdir -p /home/operator/.ssh | mkdir | 0 | capstone-onboard-server | Silent on completion |
| sudo mkdir -p /mnt/data | mkdir | 0 | learn-filesystems-20, learn-filesystems-21, independent-filesystems-busy-release | Silent on completion |
| sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data | mkdir, mount | 0 | learn-filesystems-13, learn-filesystems-23, learn-filesystems-24, learn-filesystems-27 | Silent on completion |
| sudo mkdir -p /mnt/raid-lab | mkdir | 0 | l_6_guide-a07a70bf7599 | Silent on completion |
| sudo mkdir -p /opt/company | mkdir | 0 | ptask_2_1 | Silent on completion |
| sudo mkdir -p /opt/company/development/frontend /opt/company/development/backend /opt/company/testing /opt/company/operations /opt/company/documentation /opt/company/configuration /opt/company/logs /opt/company/backups | mkdir | 0 | ptask_2_1 | Silent on completion |
| sudo mkdir -p /opt/myapp | mkdir | 0 | checkpoint-users, l_8_guide-92315f8be0d5 | Silent on completion |
| sudo mkdir -p /srv/dev | mkdir | 0 | capstone-team-access | Silent on completion |
| sudo mkdir -p /srv/devteam | mkdir | 0 | l_3_guide-e90b44860144 | Silent on completion |
| sudo mkdir -p /srv/ops | mkdir | 0 | capstone-team-access | Silent on completion |
| sudo mkdir -p /srv/projects | mkdir | 0 | work-groups-team-workspace, checkpoint-groups | Silent on completion |
| sudo mkdir -p /srv/projects/webapp | mkdir | 0 | l_1_guide-9d723d0c2897, c1-lab-groups, asgn_3_1 | Silent on completion |
| sudo mkdir -p /srv/shared | mkdir | 0 | l_3_guide-6c79deae4a4d | Silent on completion |
| sudo mkdir -p /var/www/html | mkdir | 0 | capstone-web-server | Silent on completion |
| sudo mkdir /data/team | mkdir | 0 | capstone-data-disk | Silent on completion |
| sudo mkdir /srv/drop | mkdir | 0 | work-permissions-sticky-drop, checkpoint-permissions | Silent on completion |
| sudo mkfs.ext4 -L archive /dev/sdb1 | mkfs.ext4 | 0 | independent-filesystems-confirm-volume-label | mke2fs 1.47.0 (5-Feb-2023) / Creating filesystem with 5242619 4k blocks and 1310654 inodes |
| sudo mkfs.ext4 -L data /dev/sdb1 | mkfs.ext4 | 0, 1 | learn-filesystems-11, learn-filesystems-13, learn-filesystems-29, learn-filesystems-30 | mke2fs 1.47.0 (5-Feb-2023) / Creating filesystem with 5242619 4k blocks and 1310654 inodes |
| sudo mkfs.vfat -F 32 -n PORTABLE /dev/sdb1 | mkfs.vfat | 0 | learn-filesystems-13 | mkfs.fat 4.2 (2021-01-31) |
| sudo mkfs.xfs -f /dev/sdb1 | mkfs.xfs | 0 | learn-filesystems-12 | meta-data=/dev/sdb1  isize=512    agcount=4 / data     =                    bsize=4096   blocks=5242619 |
| sudo mkfs.xfs /dev/sdb1 | mkfs.xfs | 1 | learn-filesystems-12 | mkfs.xfs: /dev/sdb1 appears to contain an existing filesystem; use -f to overwrite. |
| sudo mount -a | mount | 0, 32 | learn-filesystems-21, learn-filesystems-22, learn-filesystems-29, work-filesystems-persistent-data | /etc/fstab:4: source or mount point unavailable |
| sudo mount -o ro /dev/sdb1 /mnt/data | mount | 0 | learn-filesystems-20 | Silent on completion |
| sudo mount /dev/sdb1 /mnt/data | mount | 0 | learn-filesystems-25, learn-filesystems-30, independent-filesystems-busy-release | Silent on completion |
| sudo nginx -t | nginx | 0 | learn-services-4, work-services-port-in-use, capstone-web-server, capstone-incident-drill | nginx: the configuration file /etc/nginx/nginx.conf syntax is ok / nginx: configuration file /etc/nginx/nginx.conf test is successful |
| sudo nginx -t && sudo systemctl reload nginx | nginx, systemctl | 0 | independent-services-safe-reload, checkpoint-services | nginx: the configuration file /etc/nginx/nginx.conf syntax is ok / nginx: configuration file /etc/nginx/nginx.conf test is successful |
| sudo parted -s /dev/sdb mklabel gpt | parted | 0 | work-disks-gpt-data-slice, checkpoint-disks, capstone-data-disk | Silent on completion |
| sudo parted -s /dev/sdb mklabel gpt mkpart data 1MiB 100% | parted | 0 | learn-disks-10 | Silent on completion |
| sudo parted -s /dev/sdb mkpart data 1MiB 100% | parted | 0 | work-disks-gpt-data-slice, checkpoint-disks, capstone-data-disk | Silent on completion |
| sudo parted -s /dev/sdb mkpart data 50% 100% | parted | 0 | learn-disks-7 | Silent on completion |
| sudo parted -s /dev/sdb resizepart 1 100% | parted | 0 | learn-disks-7 | Silent on completion |
| sudo parted -s /dev/sdb rm 2 | parted | 0 | learn-disks-7 | Silent on completion |
| sudo parted /dev/sdb align-check optimal 1 | parted | 0 | learn-disks-6 | 1 aligned |
| sudo parted /dev/sdb mklabel gpt | parted | 0 | learn-disks-6, learn-disks-7 | Silent on completion |
| sudo parted /dev/sdb mkpart primary ext4 1MiB 50% | parted | 0 | learn-disks-6, learn-disks-7 | Silent on completion |
| sudo parted /dev/sdb print | parted | 1 | learn-disks-6 | Error: /dev/sdb: unrecognised disk label |
| sudo parted /dev/sdb unit GiB print | parted | 0 | learn-disks-6, learn-disks-7 | Model: ATA Virtual Disk (scsi) / Disk /dev/sdb: 20.0GiB |
| sudo passwd -e alice | passwd | 0 | c1-lab-passwords, l_1_guide-fixture-f35ea5f14871 | passwd: password expiry information changed. |
| sudo passwd -e priya | passwd | 0 | work-users-onboard-priya, checkpoint-users | passwd: password expiry information changed. |
| sudo passwd -l alice | passwd | 0 | c1-lab-passwords | passwd: password changed. |
| sudo passwd -l developer1 | passwd | 0 | l_1_guide-fixture-77bc30b4711d | passwd: password changed. |
| sudo passwd -l developer2 | passwd | 0 | asgn_1_2 | passwd: password changed. |
| sudo passwd -S alice | passwd | 0 | c1-lab-passwords, l_1_guide-fixture-6a101dab7770, ptask_1_2 | alice P 11/22/2026 1 90 14 14 |
| sudo passwd -S appsvc > account-status.txt | passwd | 0 | work-permissions-access-audit | Silent on completion |
| sudo passwd -S developer1 | passwd | 0 | l_1_guide-fixture-03fc83a6be0e | developer1 P 11/22/2026 0 99999 7 -1 |
| sudo passwd -S developer2 | passwd | 0 | asgn_1_2 | developer2 L 11/22/2026 0 99999 7 -1 |
| sudo passwd -S priya | passwd | 0 | work-users-restore-login, work-users-offboard-priya | priya P 11/22/2026 0 99999 7 -1 |
| sudo passwd -u alice | passwd | 0 | c1-lab-passwords | passwd: password changed. |
| sudo passwd -u developer1 | passwd | 0 | l_1_guide-fixture-924736e38925 | passwd: password changed. |
| sudo passwd -u developer2 | passwd | 0 | asgn_1_2 | passwd: password changed. |
| sudo passwd admin1 | passwd | 0 | asgn_1_1 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd alice | passwd | 0 | c1-lab-users, l_1_guide-fixture-24ad06af0fa7 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd bob | passwd | 0 | c1-lab-users | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd developer1 | passwd | 0 | l_1_guide-fixture-1af066b05209, asgn_1_1 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd developer2 | passwd | 0 | asgn_1_1 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd priya | passwd | 0 | work-users-onboard-priya, checkpoint-users | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo passwd tester1 | passwd | 0 | asgn_1_1 | passwd: password updated successfully / [Simulated password set. No password was collected.] |
| sudo rm -f /etc/systemd/system/myworker.service | rm | 0 | l_4_guide-46c39d41f0bc | Silent on completion |
| sudo rm /var/log/retired.log | rm | 0 | work-filesystems-var-full, capstone-incident-drill | Silent on completion |
| sudo rpm -ivh /tmp/nginx.rpm | rpm | 1, 0 | learn-packages-9 | error: Failed dependencies: /   nginx-filesystem is needed by nginx-1.24.0-4.el9.x86_64 |
| sudo smartctl -i /dev/sdb | smartctl | 0 | audit-disks-attach-evidence | === START OF INFORMATION SECTION === / Device Model:     LearnHub Virtual Disk |
| sudo ss -lntp | ss | 0 | l_4_guide-7a42fa3bfc66 | Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port / tcp   LISTEN 0      128    0.0.0.0:22         0.0.0.0:* |
| sudo ss -lntp '( sport = :8000 )' | ss | 0 | l_8_guide-e4be6749896a | Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port / tcp   LISTEN 0      128    0.0.0.0:22         0.0.0.0:* |
| sudo su - build 2>&1 | su | 1 | audit-users-home-skeleton | This account is currently not available. |
| sudo systemctl daemon-reload | systemctl | 0 | l_4_guide-f7177e1dd47f, l_4_guide-46c39d41f0bc, l_4_guide-524af229ce62, learn-services-10 | Silent on completion |
| sudo systemctl disable --now nginx | systemctl | 0 | l_8_guide-eb3aed83e1ec | Silent on completion |
| sudo systemctl disable nginx | systemctl | 0 | l_8_guide-9d1fd5d312f1, ptask_8_1, asgn_8_1 | Silent on completion |
| sudo systemctl enable --now myapp | systemctl | 0 | learn-services-10, work-services-app-unit, work-services-least-privilege-app | Silent on completion |
| sudo systemctl enable --now nginx | systemctl | 0 | l_4_guide-eedc33abadc0, learn-services-7, l_8_guide-73ae76b38314, work-services-enable-web | Silent on completion |
| sudo systemctl enable nginx | systemctl | 0 | l_4_guide-504b15ab4483, learn-services-6, learn-services-12, l_8_guide-a6979db946b9 | Silent on completion |
| sudo systemctl mask --now nginx | systemctl | 0 | learn-services-7 | Silent on completion |
| sudo systemctl reload nginx | systemctl | 0 | learn-services-4, l_8_guide-deb7334407f8, ptask_8_1, asgn_8_1 | Silent on completion |
| sudo systemctl restart nginx | systemctl | 0, 1 | l_1_guide-ec40ddb6fa1d, l_4_guide-524af229ce62, learn-services-5, l_8_guide-a788c3cbc125 | Job for nginx.service failed because the control process exited with error code. / See 'systemctl status nginx.service' and 'journalctl -xeu nginx.service' for  |
| sudo systemctl start nginx | systemctl | 0, 1 | l_4_guide-05d1ae66553c, learn-services-5, learn-services-7, learn-services-12 | Failed to start nginx.service: Unit nginx.service is masked. |
| sudo systemctl stop nginx | systemctl | 0 | learn-services-3, l_8_guide-7e5dbf115f0c, ptask_8_1, asgn_8_1 | Silent on completion |
| sudo systemctl stop test-web | systemctl | 0 | learn-services-12, work-services-port-in-use, checkpoint-services, capstone-incident-drill | Silent on completion |
| sudo systemctl try-restart nginx | systemctl | 0 | learn-services-5 | Silent on completion |
| sudo systemctl unmask nginx | systemctl | 0 | learn-services-7 | Silent on completion |
| sudo tail -2 /var/log/syslog | tail | 0 | learn-filesystems-7 | Nov 22 09:18:01 web01 CRON[901]: (root) CMD (backup.sh) / Nov 22 09:20:33 web01 nginx[640]: ERROR upstream timed out |
| sudo tar -czf /home/alex/priya-home.tar.gz /home/priya | tar | 0 | work-users-offboard-priya | Silent on completion |
| sudo touch /mnt/data/blocked | touch | 1 | learn-filesystems-20 | touch: cannot touch '/mnt/data/blocked': Permission denied |
| sudo touch /opt/company/development/frontend/notes.txt /opt/company/development/backend/notes.txt /opt/company/testing/notes.txt /opt/company/operations/notes.txt /opt/company/documentation/notes.txt /opt/company/configuration/notes.txt /opt/company/logs/notes.txt /opt/company/backups/notes.txt | touch | 0 | ptask_2_1 | Silent on completion |
| sudo tune2fs -l /dev/sda2 | tune2fs | 0 | audit-filesystems-ext-metadata | Filesystem volume name:   rootfs / Filesystem UUID:          3f2c3510-53de-45f3-8c2f-316587d7d221 |
| sudo umount /data | umount | 0 | capstone-data-disk | Silent on completion |
| sudo umount /dev/sdb1 | umount | 0 | learn-filesystems-25, learn-filesystems-28 | Silent on completion |
| sudo umount /mnt/data | umount | 32, 0 | learn-filesystems-23, learn-filesystems-24, learn-filesystems-29, learn-filesystems-30 | umount: /mnt/data: target is busy. |
| sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  appsvc | useradd | 0 | l_1_guide-81203ffbe342 | Silent on completion |
| sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  myapp | useradd | 0 | l_1_guide-00f5271102e1 | Silent on completion |
| sudo useradd  -m  -d /srv/home/deployer  -s /bin/bash  deployer | useradd | 0 | l_1_guide-9c4938724580 | Silent on completion |
| sudo useradd --system --user-group --home-dir /opt/myapp --shell /usr/sbin/nologin myapp | useradd | 0 | l_8_guide-293b040ff657 | Silent on completion |
| sudo useradd -m -d /home/build -s /usr/sbin/nologin -G builders build | useradd | 0 | audit-users-home-skeleton | Silent on completion |
| sudo useradd -m -s /bin/bash admin1 | useradd | 0 | asgn_1_1 | Silent on completion |
| sudo useradd -m -s /bin/bash alice | useradd | 0 | c1-lab-users | Silent on completion |
| sudo useradd -m -s /bin/bash bob | useradd | 0 | c1-lab-users | Silent on completion |
| sudo useradd -m -s /bin/bash deploy | useradd | 0 | l_1_guide-03aa990880a2 | Silent on completion |
| sudo useradd -m -s /bin/bash dev1 | useradd | 0 | asgn_3_1 | Silent on completion |
| sudo useradd -m -s /bin/bash dev2 | useradd | 0 | asgn_3_1 | Silent on completion |
| sudo useradd -m -s /bin/bash developer1 | useradd | 0 | l_1_guide-6ea95d6edcca, asgn_1_1 | Silent on completion |
| sudo useradd -m -s /bin/bash developer2 | useradd | 0 | asgn_1_1 | Silent on completion |
| sudo useradd -m -s /bin/bash mei | useradd | 0 | capstone-team-access | Silent on completion |
| sudo useradd -m -s /bin/bash operator | useradd | 0 | capstone-onboard-server | Silent on completion |
| sudo useradd -m -s /bin/bash priya | useradd | 0 | work-users-onboard-priya, checkpoint-users, capstone-team-access | Silent on completion |
| sudo useradd -m -s /bin/bash sam | useradd | 0 | capstone-team-access | Silent on completion |
| sudo useradd -m -s /bin/bash tester1 | useradd | 0 | asgn_1_1, asgn_3_1 | Silent on completion |
| sudo useradd -m -u 1500 -s /bin/bash appadmin | useradd | 0 | l_1_guide-c6434e6f5b57 | Silent on completion |
| sudo useradd -m priya | useradd | 0 | checkpoint-groups | Silent on completion |
| sudo useradd -m reader | useradd | 0 | audit-permissions-acl-mask | Silent on completion |
| sudo useradd -r -s /usr/sbin/nologin -d /opt/myapp appsvc | useradd | 0 | checkpoint-users, work-services-least-privilege-app | Silent on completion |
| sudo useradd developer1 | useradd | 0 | l_1_guide-b589aec0dfc9 | Silent on completion |
| sudo useradd username | useradd | 0 | l_1_guide-000673c1a926 | Silent on completion |
| sudo userdel -r developer1 | userdel | 0 | l_1_guide-fixture-069731373d41 | Silent on completion |
| sudo userdel -r priya | userdel | 0 | work-users-offboard-priya | Silent on completion |
| sudo userdel -r tester1 | userdel | 0 | asgn_1_1 | Silent on completion |
| sudo userdel developer1 | userdel | 0 | l_1_guide-fixture-9fb76a9bcc7f | Silent on completion |
| sudo usermod --expiredate 1 developer1 | usermod | 0 | l_1_guide-fixture-4029a9df5e91 | Silent on completion |
| sudo usermod -aG admins admin1 | usermod | 0 | asgn_1_1 | Silent on completion |
| sudo usermod -aG dev mei | usermod | 0 | capstone-team-access | Silent on completion |
| sudo usermod -aG dev priya | usermod | 0 | work-groups-missing-membership, checkpoint-groups, capstone-team-access | Silent on completion |
| sudo usermod -aG dev,docker priya | usermod | 0 | work-users-onboard-priya, checkpoint-users | Silent on completion |
| sudo usermod -aG developers alice | usermod | 0 | c1-lab-groups, l_1_guide-fixture-b515f7f27463 | Silent on completion |
| sudo usermod -aG developers bob | usermod | 0 | c1-lab-groups, l_1_guide-fixture-02c5edb0863c | Silent on completion |
| sudo usermod -aG developers charlie | usermod | 0 | l_1_guide-fixture-72048d2247cd | Silent on completion |
| sudo usermod -aG developers dev2 | usermod | 0 | asgn_3_1 | Silent on completion |
| sudo usermod -aG developers developer1 | usermod | 0 | asgn_1_1 | Silent on completion |
| sudo usermod -aG developers developer2 | usermod | 0 | asgn_1_1 | Silent on completion |
| sudo usermod -aG ops sam | usermod | 0 | capstone-team-access | Silent on completion |
| sudo usermod -aG sudo admin1 | usermod | 0 | asgn_1_2 | Silent on completion |
| sudo usermod -aG sudo alice | usermod | 0 | l_1_guide-fixture-95fd2bb38dcb | Silent on completion |
| sudo usermod -aG sudo,platform operator | usermod | 0 | capstone-onboard-server | Silent on completion |
| sudo usermod -aG team alex | usermod | 0 | audit-groups-session-groups | Silent on completion |
| sudo usermod -aG testers tester1 | usermod | 0 | asgn_1_1 | Silent on completion |
| sudo usermod -c "Backend Developer" developer1 | usermod | 0 | l_1_guide-fixture-43b3cf0bdf0c | Silent on completion |
| sudo usermod -d /home/dev1 -m developer1 | usermod | 0 | l_1_guide-fixture-2c0c18c7dc0e | Silent on completion |
| sudo usermod -d /home/priyap -m priyap | usermod | 0 | independent-users-rename-account-home | Silent on completion |
| sudo usermod -e 2026-12-15 priya | usermod | 0 | independent-users-expire-interactive-login | Silent on completion |
| sudo usermod -g developers alice | usermod | 0 | l_1_guide-fixture-662ae00a43b8 | Silent on completion |
| sudo usermod -L alice | usermod | 0 | ptask_1_2 | Silent on completion |
| sudo usermod -L developer1 | usermod | 0 | l_1_guide-fixture-0ecf13bc5dc1 | Silent on completion |
| sudo usermod -L priya | usermod | 0 | work-users-offboard-priya | Silent on completion |
| sudo usermod -l priyap priya | usermod | 0 | independent-users-rename-account-home | Silent on completion |
| sudo usermod -s /bin/bash developer1 | usermod | 0 | l_1_guide-fixture-783b525351f9 | Silent on completion |
| sudo usermod -u 1600 developer1 | usermod | 0 | l_1_guide-fixture-bf046cfad616 | Silent on completion |
| sudo usermod -U alice | usermod | 0 | ptask_1_2 | Silent on completion |
| sudo usermod -U priya | usermod | 0 | work-users-restore-login | Silent on completion |
| sudo visudo -c | visudo | 0 | audit-users-logins-and-policy | /etc/sudoers: parsed OK |
| sudo visudo -c -f /etc/sudoers.d/ops-control | visudo | 0 | capstone-team-access | /etc/sudoers.d/ops-control: parsed OK |
| sudo whoami | whoami | 0 | l_1_guide-97ebd2c2c8fc | root |
| sync | sync | 0 | learn-filesystems-23 | Silent on completion |
| systemctl --failed | systemctl | 0 | l_8_guide-482b440ad0ef, audit-services-boot-target, work-services-on-call-journal | UNIT            LOAD   ACTIVE SUB     DESCRIPTION |
| systemctl cat myapp | systemctl | 0 | learn-services-11 | # /etc/systemd/system/myapp.service / [Unit] |
| systemctl get-default | systemctl | 0 | audit-services-boot-target | multi-user.target |
| systemctl is-active myapp | systemctl | 0 | learn-services-10 | active |
| systemctl is-active nginx | systemctl | 0, 3 | learn-services-3, learn-services-6, learn-services-7, l_8_guide-4f2918ef88d9 | active |
| systemctl is-active nginx && systemctl is-enabled nginx | systemctl | 0 | learn-services-12 | active / enabled |
| systemctl is-active sshd | systemctl | 0 | learn-services-2 | active |
| systemctl is-enabled myapp | systemctl | 0 | learn-services-10 | enabled |
| systemctl is-enabled nginx | systemctl | 0, 1 | learn-services-6, l_8_guide-4f2918ef88d9, ptask_8_1, asgn_8_1 | enabled |
| systemctl list-timers | systemctl | 0 | audit-services-boot-target | NEXT  LEFT  LAST  PASSED  UNIT  ACTIVATES /  |
| systemctl list-unit-files --type=service | systemctl | 0 | l_8_guide-3cc7714976e9 | UNIT FILE       STATE PRESET / cron.service enabled enabled |
| systemctl list-units --type=service | systemctl | 0 | l_8_guide-d71ce0808972 | UNIT            LOAD   ACTIVE SUB     DESCRIPTION / cron.service    loaded active running Regular background program processing daemon |
| systemctl list-units --type=service --all | systemctl | 0 | l_8_guide-390df6165179 | UNIT            LOAD   ACTIVE SUB     DESCRIPTION / cron.service    loaded active running Regular background program processing daemon |
| systemctl list-units --type=service --state=running | systemctl | 0 | learn-services-1, asgn_8_1 | UNIT            LOAD   ACTIVE SUB     DESCRIPTION / cron.service    loaded active running Regular background program processing daemon |
| systemctl show nginx -p MainPID --value | systemctl | 0 | learn-services-4, learn-services-5 | 640 |
| systemctl status myapp | systemctl | 3 | learn-services-11 | ○ myapp.service - My App /      Loaded: loaded (/etc/systemd/system/myapp.service; disabled; preset: enabled) |
| systemctl status nginx | systemctl | 0, 3 | l_4_guide-62ba9ee8e608, learn-services-12, l_8_guide-85bea6219617, ptask_8_1 | ● nginx.service - A high performance web server /      Loaded: loaded (/lib/systemd/system/nginx.service; enabled; preset: enabled) |
| systemctl status sshd | systemctl | 0 | learn-services-2 | ● sshd.service - OpenBSD Secure Shell server /      Loaded: loaded (/lib/systemd/system/sshd.service; enabled; preset: enabled) |
| systemctl status test-web | systemctl | 0 | learn-services-12 | ● test-web.service - test-web.service /      Loaded: loaded (/lib/systemd/system/test-web.service; disabled; preset: enabled) |
| systemd-analyze verify /etc/systemd/system/myapp.service | systemd-analyze | 0 | learn-services-10, learn-services-11 | Silent on completion |
| tail -n 1 deploy.log > handoff.txt | tail | 0 | work-commands-retain-summary | Silent on completion |
| tail -n 1 notes.txt | tail | 0 | audit-commands-streams | call the bank |
| tail -n 50 app.log | tail | 0 | l_2_guide-fixture-1e1e2267ea27 | Silent on completion |
| tar -czf config.tar.gz config.txt | tar | 0 | audit-files-write-and-archive | Silent on completion |
| tar -czf release.tar.gz release | tar | 0 | checkpoint-files | Silent on completion |
| tar -tzf config.tar.gz | tar | 0 | audit-files-write-and-archive | config.txt |
| top | top | 0 | l_4_guide-a088b862d0c1 | top - 10:42:00 up 2 days, 1 user, load average: 0.45, 0.60, 0.70 / Tasks: 3 total, 0 running, 3 sleeping, 0 stopped, 0 zombie |
| top -b -n 1 | top | 0 | l_4_guide-cfe6a020b922 | top - 10:42:00 up 2 days, 1 user, load average: 0.45, 0.60, 0.70 / Tasks: 3 total, 0 running, 3 sleeping, 0 stopped, 0 zombie |
| top -b -n 1 -o %CPU | top | 0 | learn-processes-3 | top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71 / Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie |
| top -b -n 1 -o %MEM | top | 0 | learn-processes-3 | top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71 / Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie |
| top -b -n 1 -p 3120 | top | 0 | learn-processes-3, learn-processes-7, guided-processes-top-sample | top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71 / Tasks: 1 total, 1 running, 0 sleeping, 0 stopped, 0 zombie |
| top -b -n 1 -p 3301 | top | 0 | learn-processes-5 | top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71 / Tasks: 1 total, 0 running, 1 sleeping, 0 stopped, 0 zombie |
| top -p 1234 | top | 0 | l_4_guide-138ed6b1e9f9 | top - 10:42:00 up 2 days, 1 user, load average: 0.45, 0.60, 0.70 / Tasks: 0 total, 0 running, 0 sleeping, 0 stopped, 0 zombie |
| touch -t 202611132000 file.txt | touch | 0 | l_2_guide-4f2f2700c29d | Silent on completion |
| touch app.log | touch | 0 | c1-lab-lab1, l_2_guide-584e32c81c28 | Silent on completion |
| touch company/developers/file1.txt company/developers/file2.txt company/developers/file3.txt company/developers/report.txt company/developers/notes.txt company/testers/file1.txt company/testers/file2.txt company/testers/file3.txt company/testers/report.txt company/testers/notes.txt company/devops/file1.txt company/devops/file2.txt company/devops/file3.txt company/devops/report.txt company/devops/notes.txt company/shared/file1.txt company/shared/file2.txt company/shared/file3.txt company/shared/report.txt company/shared/notes.txt | touch | 0 | asgn_2_1 | Silent on completion |
| touch file.txt | touch | 0 | l_2_guide-076dbb4fc1b2 | Silent on completion |
| touch file1.txt file2.txt file3.txt | touch | 0 | l_2_guide-a7617a0a0151 | Silent on completion |
| touch important.conf | touch | 0 | c1-lab-lab3 | Silent on completion |
| touch keep.log scratch.log | touch | 0 | audit-files-confirm-removal | Silent on completion |
| touch marker | touch | 0 | audit-permissions-special-display | Silent on completion |
| touch private-handoff | touch | 0 | checkpoint-permissions | Silent on completion |
| touch private.txt | touch | 0 | l_3_guide-b54685672214 | Silent on completion |
| touch private/audit.txt | touch | 0 | audit-permissions-special-display | Silent on completion |
| touch team.txt | touch | 0 | audit-groups-session-groups | Silent on completion |
| tree -L 1 / | tree | 0 | learn-filesystems-3 | / / ├── bin -> usr/bin |
| tree /opt/company | tree | 0 | ptask_2_1 | /opt/company / ├── backups |
| tree company | tree | 0 | asgn_2_1 | company / ├── developers |
| true && echo ready | true, echo | 0 | audit-commands-status | ready |
| type ll | type | 0 | audit-commands-help | ll is aliased to 'ls -l' |
| type ls | type | 0 | work-filesystems-directory-tour | ls is /usr/bin/ls |
| ulimit -n | ulimit | 0 | audit-processes-background-pid | 1024 |
| umask | umask | 0 | l_3_guide-ed82910a435e, l_3_guide-cd079cda45ae | 0022 |
| umask -S | umask | 0 | l_3_guide-8549ef5c4a6e | u=rwx,g=rx,o=rx |
| umask 077 | umask | 0 | l_3_guide-b54685672214, checkpoint-permissions | Silent on completion |
| uname --help | uname | 0 | work-basics-kernel-flag | Usage: uname [OPTION]... / Print certain system information. |
| uname --release 2>&1 | uname | 1 | learn-basics-1, audit-basics-identity | uname: unrecognized option '--release' / Try 'uname --help' for more information. |
| uname -o | uname | 0 | learn-basics-1 | GNU/Linux |
| uname -r | uname | 0 | learn-basics-1, audit-basics-identity, guided-basics-running-release, work-basics-shift-handoff | 6.8.0-45-generic |
| uname -s | uname | 0 | audit-basics-files-and-licenses | Linux |
| uname -smr | uname | 0 | learn-basics-6 | Linux 6.8.0-45-generic x86_64 |
| uptime | uptime | 0 | audit-commands-host-status | 09:41:02 up 12 days,  3:07,  1 user,  load average: 0.21, 0.34, 0.30 |
| vmstat 1 | vmstat | 0 | l_6_guide-8975ba6eb747 | procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu----- /  r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa |
| w | w | 0 | audit-users-logins-and-policy | 09:41:02 up 12 days,  3:07,  1 user,  load average: 0.21, 0.34, 0.30 / USER     TTY      FROM             LOGIN@   IDLE   WHAT |
| wc -l app.log | wc | 0 | l_2_guide-fixture-f9cc7af4bd17 | 0 |
| wc -l report.jpg | wc | 0 | audit-files-indexed-search | 1 |
| whatis ls | whatis | 0 | audit-commands-help | ls (1) - list directory contents |
| which htop | which | 0 | learn-packages-4 | /usr/bin/htop |
| which ls | which | 0 | audit-commands-help, learn-filesystems-5 | /usr/bin/ls |
| which nginx | which | 1 | learn-packages-6 | Silent on completion |
| which python3 | which | 0 | c1-lab-lab4, l_2_guide-5ad358626136, l_5_guide-8c9b4cf22702 | /usr/bin/python3 |
| who | who | 0 | audit-users-logins-and-policy | alex     pts/0        2026-11-25 08:00 (192.0.2.12) |
| whoami | whoami | 0 | audit-basics-identity, work-basics-shift-handoff, checkpoint-basics, learn-commands-1 | alex |

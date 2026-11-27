const e={"m02/interactive-basics/s1":{markdown:`# Everything is a file

Linux represents ordinary files, devices and many kernel interfaces as paths. Which path you open matters: a regular file stores bytes, while a device or virtual interface can produce or consume them.

Use /dev/null to discard output and /proc to read live system information where it is available. Device files and virtual files can behave differently from regular files.

$ echo discard > /dev/null; uname -s
Linux

$ stat -c %F /dev/null
character special file

$ cat /etc/hostname
web01`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Linux represents ordinary files, devices and many kernel interfaces as paths. Which path you open matters: a regular file stores bytes, while a device or virtual interface can produce or consume them.</p><p>Use <code>/dev/null</code> to discard output and <code>/proc</code> to read live system information where it is available. Device files and virtual files can behave differently from regular files.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ echo discard &gt; /dev/null; uname -s
Linux

$ stat -c %F /dev/null
character special file

$ cat /etc/hostname
web01</code></pre><p><a href="#/basics/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p1/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s1":{markdown:`# Pipes & redirection

A pipe connects the standard output of one program to the standard input of the next. Redirection connects a stream to a file: > replaces it, >> appends, < reads it and 2> captures standard error.

Operators are applied left to right, so >output 2>&1 sends both streams to the file. Check the intended destination before overwriting it.

$ cat events.log | grep ERROR > errors.txt

$ echo Reviewed >> todo.txt

$ ls absent.txt 2> failure.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A pipe connects the standard output of one program to the standard input of the next. Redirection connects a stream to a file: <code>&gt;</code> replaces it, <code>&gt;&gt;</code> appends, <code>&lt;</code> reads it and <code>2&gt;</code> captures standard error.</p><p>Operators are applied left to right, so <code>&gt;output 2&gt;&amp;1</code> sends both streams to the file. Check the intended destination before overwriting it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat events.log | grep ERROR &gt; errors.txt

$ echo Reviewed &gt;&gt; todo.txt

$ ls absent.txt 2&gt; failure.txt</code></pre><p><a href="#/commands/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s2":{markdown:`# Wildcards & quoting

Bash expands unquoted *, ? and bracket patterns into matching pathnames before launching a command. Hidden names need an explicit leading dot unless shell options say otherwise.

Quote a filename with spaces to pass one argument. Quoting a glob makes it literal. Verify the matches with a read-only command before using any wildcard to make changes.

$ cat ?.log
alpha
beta

$ cat "daily report.txt" > summary.txt

$ cat [ab].log > merged.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Bash expands unquoted <code>*</code>, <code>?</code> and bracket patterns into matching pathnames before launching a command. Hidden names need an explicit leading dot unless shell options say otherwise.</p><p>Quote a filename with spaces to pass one argument. Quoting a glob makes it literal. Verify the matches with a read-only command before using any wildcard to make changes.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat ?.log
alpha
beta

$ cat "daily report.txt" &gt; summary.txt

$ cat [ab].log &gt; merged.txt</code></pre><p><a href="#/commands/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p8/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s3":{markdown:`# Viewing files

head reads from the start and tail from the end. Use -n to choose the number of lines. Interactive less can page or search a large file without editing it.

In a real terminal use / to search in less and q to exit. The virtual lab returns the file text for inspection rather than running the full-screen pager.

$ head -n 2 events.log
BOOT
INFO started

$ tail -n 2 events.log > handoff.txt

$ less events.log
BOOT
INFO started
ERROR disk
ERROR network
READY`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>head</code> reads from the start and <code>tail</code> from the end. Use <code>-n</code> to choose the number of lines. Interactive <code>less</code> can page or search a large file without editing it.</p><p>In a real terminal use <kbd>/</kbd> to search in less and <kbd>q</kbd> to exit. The virtual lab returns the file text for inspection rather than running the full-screen pager.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ head -n 2 events.log
BOOT
INFO started

$ tail -n 2 events.log &gt; handoff.txt

$ less events.log
BOOT
INFO started
ERROR disk
ERROR network
READY</code></pre><p><a href="#/commands/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s4":{markdown:`# Chaining & shortcuts

&& runs the next command only after success, || only after failure, and ; regardless of the earlier exit status. The shell evaluates these operators using exit codes.

Create interactive shortcuts with alias. In a real Bash session, Tab completes names, Ctrl+C interrupts the foreground command, Ctrl+D sends end-of-input, and Ctrl+L clears the display.

$ mkdir build && cd build && pwd
/home/alex/build

$ alias summary='tail -n 2 events.log'
$ summary
ERROR network
READY

$ ls missing.txt || echo Missing > fallback.txt
! ls: cannot access 'missing.txt': No such file or directory`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>&amp;&amp;</code> runs the next command only after success, <code>||</code> only after failure, and <code>;</code> regardless of the earlier exit status. The shell evaluates these operators using exit codes.</p><p>Create interactive shortcuts with <code>alias</code>. In a real Bash session, Tab completes names, Ctrl+C interrupts the foreground command, Ctrl+D sends end-of-input, and Ctrl+L clears the display.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ mkdir build &amp;&amp; cd build &amp;&amp; pwd
/home/alex/build

$ alias summary='tail -n 2 events.log'
$ summary
ERROR network
READY

$ ls missing.txt || echo Missing &gt; fallback.txt
! ls: cannot access 'missing.txt': No such file or directory</code></pre><p><a href="#/commands/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p16/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s1":{markdown:`# Inspect: ls, stat & file

ls -l lists modes, owners and size. stat exposes exact metadata such as an inode and timestamps. file examines contents so a filename extension need not match the actual type.

Filesystem flags add another control. lsattr shows flags such as immutable and append-only on supported filesystems. Use chattr only on the intended file and with the appropriate privileges.

$ file run.txt
run.txt: script, ASCII text executable

$ ls -l owned.txt
$ stat -c %a owned.txt
644

$ sudo chattr +i owned.txt
$ lsattr owned.txt
----i---------e------- owned.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>ls -l</code> lists modes, owners and size. <code>stat</code> exposes exact metadata such as an inode and timestamps. <code>file</code> examines contents so a filename extension need not match the actual type.</p><p>Filesystem flags add another control. <code>lsattr</code> shows flags such as immutable and append-only on supported filesystems. Use <code>chattr</code> only on the intended file and with the appropriate privileges.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ file run.txt
run.txt: script, ASCII text executable

$ ls -l owned.txt
$ stat -c %a owned.txt
644

$ sudo chattr +i owned.txt
$ lsattr owned.txt
----i---------e------- owned.txt</code></pre><p><a href="#/files/4">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s2":{markdown:`# Editing: nano & Vim

Nano is a modeless editor: type to edit, Ctrl+O writes the file and Ctrl+X exits. In Vim, i enters insert mode and Esc returns to normal mode. :wq writes and exits.

Check the file after saving and use :q! in Vim to discard unintended changes. The virtual terminal supports basic open/save work and a deterministic batch form for automated checking.

$ printf '%s\\n' reviewed | nano notes-draft.txt

$ printf '%s\\n' READY | vim -es -c 'read /dev/stdin' -c '1delete' -c wq status.txt

$ printf '%s\\n' MODE=review | nano settings.env`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Nano is a modeless editor: type to edit, Ctrl+O writes the file and Ctrl+X exits. In Vim, <kbd>i</kbd> enters insert mode and <kbd>Esc</kbd> returns to normal mode. <code>:wq</code> writes and exits.</p><p>Check the file after saving and use <code>:q!</code> in Vim to discard unintended changes. The virtual terminal supports basic open/save work and a deterministic batch form for automated checking.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ printf '%s\\n' reviewed | nano notes-draft.txt

$ printf '%s\\n' READY | vim -es -c 'read /dev/stdin' -c '1delete' -c wq status.txt

$ printf '%s\\n' MODE=review | nano settings.env</code></pre><p><a href="#/files/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p3/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s3":{markdown:`# Links: ln & ln -s

A hard link adds a pathname for an existing inode on the same filesystem. Both names address the same bytes, and removing one name leaves the other usable.

A symbolic link stores another path. A relative target is interpreted from the link’s directory. Removing or moving the target can leave the symbolic link dangling.

$ ln -s notes.txt current-note

$ ln notes.txt notes-alias
$ stat -c %h notes-alias
2

$ ln -sfn notes.txt current
$ cat current
buy milk
deploy at 5pm
call the bank`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A hard link adds a pathname for an existing inode on the same filesystem. Both names address the same bytes, and removing one name leaves the other usable.</p><p>A symbolic link stores another path. A relative target is interpreted from the link’s directory. Removing or moving the target can leave the symbolic link dangling.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ln -s notes.txt current-note

$ ln notes.txt notes-alias
$ stat -c %h notes-alias
2

$ ln -sfn notes.txt current
$ cat current
buy milk
deploy at 5pm
call the bank</code></pre><p><a href="#/files/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p9/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s4":{markdown:`# Archive: tar & gzip

Tar bundles multiple paths and their metadata into one archive. Use tar -czf to create a gzip-compressed archive and tar -tzf to list it before extracting.

Gzip compresses a byte stream. -k keeps the original file. Extract untrusted archives in an isolated destination and review entries before writing them.

$ tar -czf project.tar.gz projects

$ gzip -k notes.txt

$ gzip -k notes.txt
$ gzip -dc notes.txt.gz > recovered.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Tar bundles multiple paths and their metadata into one archive. Use <code>tar -czf</code> to create a gzip-compressed archive and <code>tar -tzf</code> to list it before extracting.</p><p>Gzip compresses a byte stream. <code>-k</code> keeps the original file. Extract untrusted archives in an isolated destination and review entries before writing them.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ tar -czf project.tar.gz projects

$ gzip -k notes.txt

$ gzip -k notes.txt
$ gzip -dc notes.txt.gz &gt; recovered.txt</code></pre><p><a href="#/files/11">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p14/s1">Read the related syllabus reference</a></p>`}},s={"m01/interactive-basics/s2":{markdown:`# Users & privileges

Your shell commonly uses $ for a regular prompt and # for a root prompt, but the prompt is configurable. Check the effective UID with id -u. UID 0 is root.

sudo attempts an authorized command as another user, root by default. Run the smallest necessary command and return to ordinary privileges for everything else.

$ id -u
1000

$ sudo id -u
0

$ sudo cat /root/maintenance.txt
maintenance approved`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Your shell commonly uses <code>$</code> for a regular prompt and <code>#</code> for a root prompt, but the prompt is configurable. Check the effective UID with <code>id -u</code>. UID 0 is root.</p><p><code>sudo</code> attempts an authorized command as another user, root by default. Run the smallest necessary command and return to ordinary privileges for everything else.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ id -u
1000

$ sudo id -u
0

$ sudo cat /root/maintenance.txt
maintenance approved</code></pre><p><a href="#/basics/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p8/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s1":{markdown:`# Account files

/etc/passwd records names, UID, primary GID, home and login shell. /etc/group maps group names to GIDs and lists supplementary members. NSS can also look up accounts from external directories.

/etc/shadow stores password-aging data and password hashes or lock markers. Ordinary readers should use getent passwd or passwd -S for the account fields they actually need.

$ getent passwd mei
mei:x:1201:1201::/home/mei:/bin/bash

$ stat -c %a /etc/shadow
640

$ getent group dev
dev:x:2300:mei`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/etc/passwd</code> records names, UID, primary GID, home and login shell. <code>/etc/group</code> maps group names to GIDs and lists supplementary members. NSS can also look up accounts from external directories.</p><p><code>/etc/shadow</code> stores password-aging data and password hashes or lock markers. Ordinary readers should use <code>getent passwd</code> or <code>passwd -S</code> for the account fields they actually need.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ getent passwd mei
mei:x:1201:1201::/home/mei:/bin/bash

$ stat -c %a /etc/shadow
640

$ getent group dev
dev:x:2300:mei</code></pre><p><a href="#/users/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p5/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s2":{markdown:`# sudo & sudoers

Sudo evaluates policy before running a command. Keep administration commands narrow and review the exact user, target identity and command in the policy.

Use visudo to edit in production and visudo -c to validate. For isolated drop-ins use -f to check a named file as well as reviewing how the main file includes it.

$ sudo visudo -c
/etc/sudoers: parsed OK

$ sudo id -u
0

$ printf '%s\\n' 'mei ALL=(root) /usr/bin/id' | sudo tee /etc/sudoers.d/40-lab
$ sudo visudo -c -f /etc/sudoers.d/40-lab
/etc/sudoers.d/40-lab: parsed OK`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Sudo evaluates policy before running a command. Keep administration commands narrow and review the exact user, target identity and command in the policy.</p><p>Use <code>visudo</code> to edit in production and <code>visudo -c</code> to validate. For isolated drop-ins use <code>-f</code> to check a named file as well as reviewing how the main file includes it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo visudo -c
/etc/sudoers: parsed OK

$ sudo id -u
0

$ printf '%s\\n' 'mei ALL=(root) /usr/bin/id' | sudo tee /etc/sudoers.d/40-lab
$ sudo visudo -c -f /etc/sudoers.d/40-lab
/etc/sudoers.d/40-lab: parsed OK</code></pre><p><a href="#/users/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p8/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s3":{markdown:`# Password aging: chage

Use chage -l to inspect local password aging, -M for the maximum age and -W for the warning period.

chage -d 0 sets the last change date to force a password change on the next eligible login. An absolute account expiry date controls the account independently.

$ sudo chage -M 90 mei

$ sudo chage -W 7 mei

$ sudo chage -M 60 -W 14 mei`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Use <code>chage -l</code> to inspect local password aging, <code>-M</code> for the maximum age and <code>-W</code> for the warning period.</p><p><code>chage -d 0</code> sets the last change date to force a password change on the next eligible login. An absolute account expiry date controls the account independently.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo chage -M 90 mei

$ sudo chage -W 7 mei

$ sudo chage -M 60 -W 14 mei</code></pre><p><a href="#/users/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p6/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s4":{markdown:`# Service accounts & nologin

Give a daemon its own account to isolate files and privileges. An account can own application files and run a supervised process while using nologin as its login shell.

Check the account with getent passwd. Choose a home only if the application needs one. A shell that blocks logins does not remove ownership or stop a service.

$ sudo useradd -r -s /usr/sbin/nologin reports

$ sudo useradd -r -d /opt/metrics -s /usr/sbin/nologin metrics

$ sudo usermod -s /usr/sbin/nologin collector`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Give a daemon its own account to isolate files and privileges. An account can own application files and run a supervised process while using <code>nologin</code> as its login shell.</p><p>Check the account with <code>getent passwd</code>. Choose a home only if the application needs one. A shell that blocks logins does not remove ownership or stop a service.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo useradd -r -s /usr/sbin/nologin reports

$ sudo useradd -r -d /opt/metrics -s /usr/sbin/nologin metrics

$ sudo usermod -s /usr/sbin/nologin collector</code></pre><p><a href="#/users/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p10/s1">Read the related syllabus reference</a></p>`},"m01/interactive-groups/s1":{markdown:`# Group files, id & groups

/etc/group stores each group’s name, numeric identifier and supplementary member list. A user’s primary GID comes from the passwd record and can be absent from the group member list.

groups lists names and id also reports numeric IDs. With a username argument they query the account database. With no username they inspect the running session credentials.

$ getent group dev
dev:x:2300:mei

$ id mei
uid=1201(mei) gid=1201(mei) groups=1201(mei),2300(dev)

$ groups mei
mei : mei dev`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/etc/group</code> stores each group’s name, numeric identifier and supplementary member list. A user’s primary GID comes from the passwd record and can be absent from the group member list.</p><p><code>groups</code> lists names and <code>id</code> also reports numeric IDs. With a username argument they query the account database. With no username they inspect the running session credentials.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ getent group dev
dev:x:2300:mei

$ id mei
uid=1201(mei) gid=1201(mei) groups=1201(mei),2300(dev)

$ groups mei
mei : mei dev</code></pre><p><a href="#/groups/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p5/s1">Read the related syllabus reference</a></p>`},"m01/interactive-groups/s2":{markdown:`# gpasswd & newgrp

gpasswd -a USER GROUP adds supplementary membership and -d removes it. An already running process keeps its credentials when the account database changes.

Open a new login or use newgrp GROUP to start a shell whose effective group is the selected group. Verify it with id -gn.

$ sudo gpasswd -a alex dev
Adding user alex to group dev

$ sudo gpasswd -d mei dev
Removing user mei from group dev

$ sudo gpasswd -a alex dev
$ newgrp dev
$ id -gn
dev`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>gpasswd -a USER GROUP</code> adds supplementary membership and <code>-d</code> removes it. An already running process keeps its credentials when the account database changes.</p><p>Open a new login or use <code>newgrp GROUP</code> to start a shell whose effective group is the selected group. Verify it with <code>id -gn</code>.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo gpasswd -a alex dev
Adding user alex to group dev

$ sudo gpasswd -d mei dev
Removing user mei from group dev

$ sudo gpasswd -a alex dev
$ newgrp dev
$ id -gn
dev</code></pre><p><a href="#/groups/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p4/s1">Read the related syllabus reference</a></p>`}},t={"m03/interactive-permissions/s1":{markdown:`# How Linux checks access

For a regular file, read, write and execute refer to its contents. For a directory, read lists names, write changes entries and execute allows traversal to a known name.

The path must be traversable down to the file. Use namei -l to inspect path components separately. Changing a readable file cannot fix a directory that blocks traversal.

$ sudo namei -l /srv/docs/readme
f: /srv/docs/readme
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwx------ root dev docs
-rw-r----- root dev readme

$ sudo chmod 710 /srv/docs

$ sudo chmod 710 /srv/docs
$ sudo -u mei cat /srv/docs/readme
Release note`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>For a regular file, read, write and execute refer to its contents. For a directory, read lists names, write changes entries and execute allows traversal to a known name.</p><p>The path must be traversable down to the file. Use <code>namei -l</code> to inspect path components separately. Changing a readable file cannot fix a directory that blocks traversal.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo namei -l /srv/docs/readme
f: /srv/docs/readme
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwx------ root dev docs
-rw-r----- root dev readme

$ sudo chmod 710 /srv/docs

$ sudo chmod 710 /srv/docs
$ sudo -u mei cat /srv/docs/readme
Release note</code></pre><p><a href="#/permissions/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p9/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s2":{markdown:`# umask

A process’s umask clears permission bits when files and directories are created. Ordinary files usually start from a requested mode of 666 and directories from 777.

With mask 027 a normally created file has mode 640 and a directory has mode 750. Changing the mask has no effect on existing files.

$ umask 027

$ umask 027; mkdir drafts

$ umask 077; touch new.profile`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A process’s <code>umask</code> clears permission bits when files and directories are created. Ordinary files usually start from a requested mode of 666 and directories from 777.</p><p>With mask 027 a normally created file has mode 640 and a directory has mode 750. Changing the mask has no effect on existing files.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ umask 027

$ umask 027; mkdir drafts

$ umask 077; touch new.profile</code></pre><p><a href="#/permissions/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p6/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s3":{markdown:`# Special bits: SUID, SGID, sticky

The leading octal mode digit selects special bits. Setuid on a supported executable changes effective UID. Setgid on a directory lets new entries inherit its owning group.

The sticky bit on a writable shared directory limits removal and rename to authorized owners. The long listing may show uppercase S or T if the corresponding execute bit is clear.

$ sudo chmod 2770 /srv/docs

$ mkdir scratch; chmod 1777 scratch

$ sudo chmod 0755 /usr/local/bin/demo-tool`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>The leading octal mode digit selects special bits. Setuid on a supported executable changes effective UID. Setgid on a directory lets new entries inherit its owning group.</p><p>The sticky bit on a writable shared directory limits removal and rename to authorized owners. The long listing may show uppercase <code>S</code> or <code>T</code> if the corresponding execute bit is clear.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo chmod 2770 /srv/docs

$ mkdir scratch; chmod 1777 scratch

$ sudo chmod 0755 /usr/local/bin/demo-tool</code></pre><p><a href="#/permissions/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p8/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s4":{markdown:`# ACLs: setfacl & getfacl

POSIX ACLs let you grant access to a named user or group. setfacl -m u:mei:r-- FILE grants read access to Mei. Path traversal permissions still apply.

The ACL mask limits effective rights for named users and groups and for the owning group. Read the requested entry and mask with getfacl before widening permissions.

$ setfacl -m u:mei:r-- memo

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>POSIX ACLs let you grant access to a named user or group. <code>setfacl -m u:mei:r-- FILE</code> grants read access to Mei. Path traversal permissions still apply.</p><p>The ACL mask limits effective rights for named users and groups and for the owning group. Read the requested entry and mask with <code>getfacl</code> before widening permissions.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ setfacl -m u:mei:r-- memo

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---</code></pre><p><a href="#/permissions/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p7/s1">Read the related syllabus reference</a></p>`}},n={"m04/interactive-processes/s1":{markdown:`# Process states & the PID tree

A PID names a running or recently exited process. Its PPID identifies its parent. Process states include running R, sleeping S, uninterruptible wait D, stopped T and zombie Z.

A zombie already exited and is waiting for its parent to collect its status. Its parent relation matters when investigating reaping. A new process may reuse a PID later.

$ ps -p 3120 -o pid,ppid,stat
PID   PPID  STAT
3120  2817  R

$ ps -p 3891 -o pid,stat,comm
PID   STAT  COMMAND
3891  Z     report-worker

$ ps -p 3891 -o pid,ppid,stat
PID   PPID  STAT
3891  2817  Z`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A PID names a running or recently exited process. Its PPID identifies its parent. Process states include running <code>R</code>, sleeping <code>S</code>, uninterruptible wait <code>D</code>, stopped <code>T</code> and zombie <code>Z</code>.</p><p>A zombie already exited and is waiting for its parent to collect its status. Its parent relation matters when investigating reaping. A new process may reuse a PID later.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ps -p 3120 -o pid,ppid,stat
PID   PPID  STAT
3120  2817  R

$ ps -p 3891 -o pid,stat,comm
PID   STAT  COMMAND
3891  Z     report-worker

$ ps -p 3891 -o pid,ppid,stat
PID   PPID  STAT
3891  2817  Z</code></pre><p><a href="#/processes/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p2/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s2":{markdown:`# /proc & htop

/proc/PID/status exposes fields such as Name, State and PPid. It is generated from kernel state and disappears when the process is gone.

htop is an interactive process viewer that can sort by resource use or display a tree. Installation is separate on many systems. The simulator displays a snapshot.

$ cat /proc/3120/status
Name:	python
State:	R (running)
Pid:	3120
PPid:	2817

$ htop
top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71
Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie
%Cpu(s): 48.0 us, 0.0 sy, 0.0 ni, 52.0 id, 0.0 wa, 0.0 hi, 0.0 si, 0.0 st
MiB Mem :  8192.0 total, 5780.0 free, 2412.0 used, 0.0 buff/cache
MiB Swap:     0.0 total,    0.0 free,    0.0 used.

$ cat /proc/3120/comm
python`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/proc/PID/status</code> exposes fields such as Name, State and PPid. It is generated from kernel state and disappears when the process is gone.</p><p><code>htop</code> is an interactive process viewer that can sort by resource use or display a tree. Installation is separate on many systems. The simulator displays a snapshot.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat /proc/3120/status
Name:	python
State:	R (running)
Pid:	3120
PPid:	2817

$ htop
top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71
Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie
%Cpu(s): 48.0 us, 0.0 sy, 0.0 ni, 52.0 id, 0.0 wa, 0.0 hi, 0.0 si, 0.0 st
MiB Mem :  8192.0 total, 5780.0 free, 2412.0 used, 0.0 buff/cache
MiB Swap:     0.0 total,    0.0 free,    0.0 used.

$ cat /proc/3120/comm
python</code></pre><p><a href="#/processes/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p11/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s3":{markdown:`# pgrep & pkill

pgrep lists matching PIDs. The -x flag matches a process name exactly. -a displays arguments, while -f changes matching to the full command line.

pkill signals the matching processes. Preview the same selection with pgrep first to avoid signalling an adjacent workload.

$ pgrep -ax python
3120 python train.py

$ pkill -TERM -x sleep

$ pgrep -af backup.sh
3301 /bin/bash backup.sh`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>pgrep</code> lists matching PIDs. The <code>-x</code> flag matches a process name exactly. <code>-a</code> displays arguments, while <code>-f</code> changes matching to the full command line.</p><p><code>pkill</code> signals the matching processes. Preview the same selection with pgrep first to avoid signalling an adjacent workload.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ pgrep -ax python
3120 python train.py

$ pkill -TERM -x sleep

$ pgrep -af backup.sh
3301 /bin/bash backup.sh</code></pre><p><a href="#/processes/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p7/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s4":{markdown:`# nohup & disown

nohup arranges for a process to ignore SIGHUP. When output is still a terminal it normally goes to nohup.out. Use & to start the command in the background.

disown removes a job from Bash’s job table without stopping it. For managed long-running production work prefer a supervisor that can report status and restart failures.

$ nohup sleep 300 &
[1] 3302
! nohup: ignoring input and appending output to 'nohup.out'

$ sleep 180 &
$ disown %1

$ nohup sleep 90 &
$ ls nohup.out
nohup.out`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>nohup</code> arranges for a process to ignore SIGHUP. When output is still a terminal it normally goes to <code>nohup.out</code>. Use <code>&amp;</code> to start the command in the background.</p><p><code>disown</code> removes a job from Bash’s job table without stopping it. For managed long-running production work prefer a supervisor that can report status and restart failures.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ nohup sleep 300 &amp;
[1] 3302
! nohup: ignoring input and appending output to 'nohup.out'

$ sleep 180 &amp;
$ disown %1

$ nohup sleep 90 &amp;
$ ls nohup.out
nohup.out</code></pre><p><a href="#/processes/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p9/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s5":{markdown:`# Troubleshoot a runaway process

Start with a CPU-ranked snapshot and verify the target’s PID and command. A CPU percentage is an observation over a sampling interval, so compare the same workload before and after.

A positive nice value lowers scheduling weight under contention. Prefer a graceful stop and verify that the exact process went away before escalating.

$ ps aux --sort=-%cpu
USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND
alex  3120  92.0  6.1   724000  511705  pts/0  R     10:00  0:00  python train.py
alex  3301  4.2   9.2   864000  771752  pts/0  S     10:00  0:00  /bin/bash backup.sh
alex  2321  3.4   0.2   0       0       pts/0  S     10:00  0:00  gzip -c report.log
root  1     0.0   0.0   0       0       ?      Ss    10:00  0:00  /sbin/init

$ renice -n 10 -p 3120
3120 (process ID) old priority 0, new priority 10

$ ps -p 3120 -o pid,comm
$ kill -TERM 3120`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Start with a CPU-ranked snapshot and verify the target’s PID and command. A CPU percentage is an observation over a sampling interval, so compare the same workload before and after.</p><p>A positive nice value lowers scheduling weight under contention. Prefer a graceful stop and verify that the exact process went away before escalating.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ps aux --sort=-%cpu
USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND
alex  3120  92.0  6.1   724000  511705  pts/0  R     10:00  0:00  python train.py
alex  3301  4.2   9.2   864000  771752  pts/0  S     10:00  0:00  /bin/bash backup.sh
alex  2321  3.4   0.2   0       0       pts/0  S     10:00  0:00  gzip -c report.log
root  1     0.0   0.0   0       0       ?      Ss    10:00  0:00  /sbin/init

$ renice -n 10 -p 3120
3120 (process ID) old priority 0, new priority 10

$ ps -p 3120 -o pid,comm
$ kill -TERM 3120</code></pre><p><a href="#/processes/11">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p15/s1">Read the related syllabus reference</a></p>`}},a={"m08/interactive-services/s1":{markdown:`# List units & targets

systemctl list-units reports loaded units. Use --type=service or --type=target to narrow the list. list-unit-files reports installed unit files and enablement.

Targets group units for an operational state. get-default reads the configured boot target and does not change it.

$ systemctl list-units --type=target
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
basic.target    loaded active active basic.target
multi-user.target loaded active active multi-user.target

$ systemctl get-default
multi-user.target

$ systemctl --failed --type=service
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
nginx.service   loaded failed failed A high performance web server`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>systemctl list-units</code> reports loaded units. Use <code>--type=service</code> or <code>--type=target</code> to narrow the list. <code>list-unit-files</code> reports installed unit files and enablement.</p><p>Targets group units for an operational state. <code>get-default</code> reads the configured boot target and does not change it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ systemctl list-units --type=target
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
basic.target    loaded active active basic.target
multi-user.target loaded active active multi-user.target

$ systemctl get-default
multi-user.target

$ systemctl --failed --type=service
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
nginx.service   loaded failed failed A high performance web server</code></pre><p><a href="#/services/3">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p5/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s2":{markdown:`# Restart policies

Restart=on-failure requests another start after a qualifying failure. Clean exit and explicit administrative stops have different semantics. RestartSec= can give the dependency or resource time to recover.

Rate limits still apply. Inspect the effective Restart property after changing a unit and use the journal to diagnose repeated failures.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure

$ sudo cp myapp.service /etc/systemd/system/myapp.service
$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=no' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>Restart=on-failure</code> requests another start after a qualifying failure. Clean exit and explicit administrative stops have different semantics. <code>RestartSec=</code> can give the dependency or resource time to recover.</p><p>Rate limits still apply. Inspect the effective <code>Restart</code> property after changing a unit and use the journal to diagnose repeated failures.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure

$ sudo cp myapp.service /etc/systemd/system/myapp.service
$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=no' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure</code></pre><p><a href="#/services/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p10/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s3":{markdown:`# Dependencies & ordering

After= sets order when both units are in the transaction. Wants= adds a weak dependency and Requires= adds a stronger dependency. Ordering does not by itself pull in the other unit.

Inspect effective relationships with systemctl show -p After and systemctl list-dependencies. Network consumers that require an online network typically combine Wants and After for network-online.target.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'After=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p After myapp
After=network-online.target

$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Wants=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl list-dependencies myapp
myapp.service
network-online.target

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Requires=nginx.service' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Requires myapp
Requires=nginx.service`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>After=</code> sets order when both units are in the transaction. <code>Wants=</code> adds a weak dependency and <code>Requires=</code> adds a stronger dependency. Ordering does not by itself pull in the other unit.</p><p>Inspect effective relationships with <code>systemctl show -p After</code> and <code>systemctl list-dependencies</code>. Network consumers that require an online network typically combine Wants and After for <code>network-online.target</code>.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'After=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p After myapp
After=network-online.target

$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Wants=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl list-dependencies myapp
myapp.service
network-online.target

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Requires=nginx.service' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Requires myapp
Requires=nginx.service</code></pre><p><a href="#/services/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p11/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s4":{markdown:`# Edit a unit safely

sudo systemctl edit NAME opens an administrator drop-in. A successful edit reloads unit definitions. Use systemctl cat NAME to show the main file and all loaded drop-in paths.

ProtectSystem=full makes system directories read-only for the service. NoNewPrivileges=yes prevents privilege gains through exec. Check requirements before applying hardening and restart affected services at the appropriate time.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'NoNewPrivileges=yes' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p NoNewPrivileges myapp
NoNewPrivileges=yes

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'ProtectSystem=full' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p ProtectSystem myapp
ProtectSystem=full

$ systemctl cat myapp
# /etc/systemd/system/myapp.service
[Unit]
Description=My App
After=network.target
`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>sudo systemctl edit NAME</code> opens an administrator drop-in. A successful edit reloads unit definitions. Use <code>systemctl cat NAME</code> to show the main file and all loaded drop-in paths.</p><p><code>ProtectSystem=full</code> makes system directories read-only for the service. <code>NoNewPrivileges=yes</code> prevents privilege gains through exec. Check requirements before applying hardening and restart affected services at the appropriate time.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'NoNewPrivileges=yes' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p NoNewPrivileges myapp
NoNewPrivileges=yes

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'ProtectSystem=full' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p ProtectSystem myapp
ProtectSystem=full

$ systemctl cat myapp
# /etc/systemd/system/myapp.service
[Unit]
Description=My App
After=network.target
</code></pre><p><a href="#/services/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p13/s1">Read the related syllabus reference</a></p>`}},r={"m05/interactive-packages/s1":{markdown:`# Repositories & trust

APT reads repositories from /etc/apt/sources.list and sources under /etc/apt/sources.list.d/. Ubuntu 24.04 uses the deb822 ubuntu.sources file by default. RHEL 9 uses DNF repositories.

APT verifies signed repository metadata and the hashes it publishes. A scoped Signed-By keyring controls whose signature can authorize a source. Review the publisher and key before trusting new repositories.

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ cat /etc/apt/sources.list.d/ubuntu.sources
Types: deb
URIs: http://archive.ubuntu.com/ubuntu/
Suites: noble noble-updates
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources > apt-trust.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>APT reads repositories from <code>/etc/apt/sources.list</code> and sources under <code>/etc/apt/sources.list.d/</code>. Ubuntu 24.04 uses the deb822 <code>ubuntu.sources</code> file by default. RHEL 9 uses DNF repositories.</p><p>APT verifies signed repository metadata and the hashes it publishes. A scoped <code>Signed-By</code> keyring controls whose signature can authorize a source. Review the publisher and key before trusting new repositories.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ cat /etc/apt/sources.list.d/ubuntu.sources
Types: deb
URIs: http://archive.ubuntu.com/ubuntu/
Suites: noble noble-updates
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources &gt; apt-trust.txt</code></pre><p><a href="#/packages/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p12/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s2":{markdown:`# Holds & version pinning

apt-mark hold keeps a package at its installed version in routine upgrades. Use showhold to review holds and unhold after the compatibility issue is resolved.

APT preferences assign priorities to candidate versions. Inspect the selected version with apt-cache policy and document a removal date for temporary pins.

$ sudo apt-mark hold curl
curl set on hold.

$ sudo mkdir -p /etc/apt/preferences.d
$ printf '%s\\n' 'Package: curl' 'Pin: version 8.5.0-2ubuntu10' 'Pin-Priority: 900' | sudo tee /etc/apt/preferences.d/70-curl
$ apt-cache policy curl
curl:
  Installed: 8.5.0-2ubuntu10
  Candidate: 8.5.0-2ubuntu10

$ sudo apt-mark hold curl
$ sudo apt-mark unhold curl
$ apt-mark showhold`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>apt-mark hold</code> keeps a package at its installed version in routine upgrades. Use <code>showhold</code> to review holds and <code>unhold</code> after the compatibility issue is resolved.</p><p>APT preferences assign priorities to candidate versions. Inspect the selected version with <code>apt-cache policy</code> and document a removal date for temporary pins.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo apt-mark hold curl
curl set on hold.

$ sudo mkdir -p /etc/apt/preferences.d
$ printf '%s\\n' 'Package: curl' 'Pin: version 8.5.0-2ubuntu10' 'Pin-Priority: 900' | sudo tee /etc/apt/preferences.d/70-curl
$ apt-cache policy curl
curl:
  Installed: 8.5.0-2ubuntu10
  Candidate: 8.5.0-2ubuntu10

$ sudo apt-mark hold curl
$ sudo apt-mark unhold curl
$ apt-mark showhold</code></pre><p><a href="#/packages/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p11/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s3":{markdown:`# Patch management

Define maintenance windows that account for service restarts and rollback. On Ubuntu, unattended-upgrades can select approved security origins. Inspect configured policy and preview before changing the host.

Check pending security updates, report the expected package changes, and verify service health after the maintenance window. A dry run should leave installed versions unchanged.

$ sudo unattended-upgrade --dry-run
Packages that will be upgraded: openssl

$ apt list --upgradable > upgrade-plan.txt

$ sudo unattended-upgrade --dry-run
$ systemctl is-active nginx
active`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Define maintenance windows that account for service restarts and rollback. On Ubuntu, unattended-upgrades can select approved security origins. Inspect configured policy and preview before changing the host.</p><p>Check pending security updates, report the expected package changes, and verify service health after the maintenance window. A dry run should leave installed versions unchanged.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo unattended-upgrade --dry-run
Packages that will be upgraded: openssl

$ apt list --upgradable &gt; upgrade-plan.txt

$ sudo unattended-upgrade --dry-run
$ systemctl is-active nginx
active</code></pre><p><a href="#/packages/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p13/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s4":{markdown:`# pip & npm

Use a Python virtual environment to isolate pip dependencies from the system interpreter. pip show inspects what is already installed. Modern distro Python can protect the base environment from direct writes.

Node projects use package.json and usually commit a lockfile. Inspect locally installed versions with npm ls --depth=0; use npm ci in a build to reproduce a compatible lockfile.

$ python3 -m venv .venv

$ python3 -m pip show requests
Name: requests
Version: 2.32.3

$ npm ls --depth=0
dashboard@1.0.0
chalk@5.3.0`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Use a Python virtual environment to isolate pip dependencies from the system interpreter. <code>pip show</code> inspects what is already installed. Modern distro Python can protect the base environment from direct writes.</p><p>Node projects use <code>package.json</code> and usually commit a lockfile. Inspect locally installed versions with <code>npm ls --depth=0</code>; use <code>npm ci</code> in a build to reproduce a compatible lockfile.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ python3 -m venv .venv

$ python3 -m pip show requests
Name: requests
Version: 2.32.3

$ npm ls --depth=0
dashboard@1.0.0
chalk@5.3.0</code></pre><p><a href="#/packages/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p8/s1">Read the related syllabus reference</a></p>`}},o={"m06/interactive-disks/s1":{markdown:`# Disk basics & naming

sda commonly names a SCSI-style disk, including many SATA devices. vda is a common virtio-block name. NVMe devices use names such as nvme0n1.

A partition on sda is named sda1, while an NVMe namespace uses a separator such as nvme0n1p1. Names can change across boots. Read the full device tree and use stable identifiers for persistent configuration.

$ lsblk -o NAME,TYPE /dev/nvme0n1
NAME         TYPE
nvme0n1      disk
└─nvme0n1p1  part

$ lsblk -d -o NAME,TYPE /dev/vda /dev/sda
NAME  TYPE
sda   disk
vda   disk

$ lsblk -o NAME,TYPE /dev/nvme0n1p1
NAME       TYPE
nvme0n1p1  part`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>sda</code> commonly names a SCSI-style disk, including many SATA devices. <code>vda</code> is a common virtio-block name. NVMe devices use names such as <code>nvme0n1</code>.</p><p>A partition on sda is named <code>sda1</code>, while an NVMe namespace uses a separator such as <code>nvme0n1p1</code>. Names can change across boots. Read the full device tree and use stable identifiers for persistent configuration.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ lsblk -o NAME,TYPE /dev/nvme0n1
NAME         TYPE
nvme0n1      disk
└─nvme0n1p1  part

$ lsblk -d -o NAME,TYPE /dev/vda /dev/sda
NAME  TYPE
sda   disk
vda   disk

$ lsblk -o NAME,TYPE /dev/nvme0n1p1
NAME       TYPE
nvme0n1p1  part</code></pre><p><a href="#/disks/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p2/s1">Read the related syllabus reference</a></p>`},"m06/interactive-disks/s2":{markdown:`# MBR vs GPT

MBR stores primary entries in the first sector and permits four primary slots. An extended entry can contain logical partitions. The familiar 2 TiB addressing limit assumes 512-byte logical sectors.

GPT uses primary and backup metadata and can hold more partition entries. Confirm firmware and interoperability constraints, then inspect the current table before choosing whether to change it.

$ lsblk -d -o NAME,PTTYPE /dev/vda
NAME  PTTYPE
vda   dos

$ lsblk -d -o NAME,PTTYPE /dev/sda /dev/vda
NAME  PTTYPE
sda   gpt
vda   dos

$ sudo parted -s /dev/sdb mklabel gpt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>MBR stores primary entries in the first sector and permits four primary slots. An extended entry can contain logical partitions. The familiar 2 TiB addressing limit assumes 512-byte logical sectors.</p><p>GPT uses primary and backup metadata and can hold more partition entries. Confirm firmware and interoperability constraints, then inspect the current table before choosing whether to change it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ lsblk -d -o NAME,PTTYPE /dev/vda
NAME  PTTYPE
vda   dos

$ lsblk -d -o NAME,PTTYPE /dev/sda /dev/vda
NAME  PTTYPE
sda   gpt
vda   dos

$ sudo parted -s /dev/sdb mklabel gpt</code></pre><p><a href="#/disks/4">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p3/s1">Read the related syllabus reference</a></p>`},"m06/interactive-disks/s3":{markdown:`# partprobe & udev

partprobe asks the kernel to reread the partition table. It cannot make an unsafe layout change to a busy device safe. Diagnose a reread failure before continuing.

Udev processes device events and can populate links and properties asynchronously. udevadm settle waits for queued events and udevadm info shows attributes on a particular device.

$ sudo partprobe /dev/sdb

$ udevadm info --query=property --name=/dev/sdb1
DEVNAME=/dev/sdb1
DEVTYPE=partition

$ sudo partprobe /dev/sdb
$ udevadm settle`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>partprobe</code> asks the kernel to reread the partition table. It cannot make an unsafe layout change to a busy device safe. Diagnose a reread failure before continuing.</p><p>Udev processes device events and can populate links and properties asynchronously. <code>udevadm settle</code> waits for queued events and <code>udevadm info</code> shows attributes on a particular device.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo partprobe /dev/sdb

$ udevadm info --query=property --name=/dev/sdb1
DEVNAME=/dev/sdb1
DEVTYPE=partition

$ sudo partprobe /dev/sdb
$ udevadm settle</code></pre><p><a href="#/disks/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p5/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s1":{markdown:`# tmpfs & special filesystems

procfs exposes process and kernel information. sysfs exposes device and kernel objects. Neither is an ordinary disk volume.

tmpfs stores files in virtual memory and can use swap. /run is commonly a tmpfs for runtime data. A temporary mount does not persist through reboot.

$ findmnt /proc
$ findmnt /sys
TARGET  SOURCE  FSTYPE  OPTIONS
/sys    sysfs   sysfs   rw,nosuid,nodev

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch
$ findmnt /mnt/scratch
$ echo session > /mnt/scratch/session.txt
$ cat /mnt/scratch/session.txt
$ sudo umount /mnt/scratch`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>procfs</code> exposes process and kernel information. <code>sysfs</code> exposes device and kernel objects. Neither is an ordinary disk volume.</p><p><code>tmpfs</code> stores files in virtual memory and can use swap. <code>/run</code> is commonly a tmpfs for runtime data. A temporary mount does not persist through reboot.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ findmnt /proc
$ findmnt /sys
TARGET  SOURCE  FSTYPE  OPTIONS
/sys    sysfs   sysfs   rw,nosuid,nodev

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch
$ findmnt /mnt/scratch
$ echo session &gt; /mnt/scratch/session.txt
$ cat /mnt/scratch/session.txt
$ sudo umount /mnt/scratch</code></pre><p><a href="#/filesystems/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p7/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s2":{markdown:`# ext4 vs XFS & inodes

Ext4 and XFS both track metadata through inodes. A file can fail to be created when no free inodes remain even if free data blocks are available.

df -i reports inode usage for mounted filesystems. Use lsblk -f to identify the filesystem type. tune2fs -l reads ext metadata and does not apply to XFS.

$ df -i /
Filesystem  Inodes   IUsed  IFree    IUse%  Mounted on
/dev/sda2   3211198  105    3211093  1%     /

$ lsblk -f /dev/sdb1
NAME  FSTYPE  FSVER  LABEL  UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS
sdb1  xfs     5      datax  1b2c4709-d2f0-423f-a8c7-51659f802001

$ sudo tune2fs -l /dev/sda2
Filesystem volume name:   rootfs
Filesystem UUID:          3f2c3510-53de-45f3-8c2f-316587d7d221
Filesystem state:         clean
Block count:              12844795
Block size:               4096`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Ext4 and XFS both track metadata through inodes. A file can fail to be created when no free inodes remain even if free data blocks are available.</p><p><code>df -i</code> reports inode usage for mounted filesystems. Use <code>lsblk -f</code> to identify the filesystem type. <code>tune2fs -l</code> reads ext metadata and does not apply to XFS.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ df -i /
Filesystem  Inodes   IUsed  IFree    IUse%  Mounted on
/dev/sda2   3211198  105    3211093  1%     /

$ lsblk -f /dev/sdb1
NAME  FSTYPE  FSVER  LABEL  UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS
sdb1  xfs     5      datax  1b2c4709-d2f0-423f-a8c7-51659f802001

$ sudo tune2fs -l /dev/sda2
Filesystem volume name:   rootfs
Filesystem UUID:          3f2c3510-53de-45f3-8c2f-316587d7d221
Filesystem state:         clean
Block count:              12844795
Block size:               4096</code></pre><p><a href="#/filesystems/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p6/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s3":{markdown:`# Resize: resize2fs & xfs_growfs

Verify the device is already larger before growing its filesystem. resize2fs operates on an ext filesystem’s device; ext4 can often grow mounted. Shrinking ext4 is an offline operation with separate checks.

Use xfs_growfs on a mounted XFS filesystem. XFS does not support shrinking. Compare the device size and the mounted size after growth.

$ sudo resize2fs /dev/sdb1
The filesystem on /dev/sdb1 is now 5242619 (4k) blocks long.

$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ sudo xfs_growfs /mnt/data
data blocks changed from 1048576 to 5242619

$ sudo resize2fs /dev/sdb1
$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ df -h /mnt/data
Filesystem  Size  Used  Avail  Use%  Mounted on
/dev/sdb1   20G   16M   19G    1%    /mnt/data`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Verify the device is already larger before growing its filesystem. <code>resize2fs</code> operates on an ext filesystem’s device; ext4 can often grow mounted. Shrinking ext4 is an offline operation with separate checks.</p><p>Use <code>xfs_growfs</code> on a mounted XFS filesystem. XFS does not support shrinking. Compare the device size and the mounted size after growth.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo resize2fs /dev/sdb1
The filesystem on /dev/sdb1 is now 5242619 (4k) blocks long.

$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ sudo xfs_growfs /mnt/data
data blocks changed from 1048576 to 5242619

$ sudo resize2fs /dev/sdb1
$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ df -h /mnt/data
Filesystem  Size  Used  Avail  Use%  Mounted on
/dev/sdb1   20G   16M   19G    1%    /mnt/data</code></pre><p><a href="#/filesystems/14">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p6/s3">Read the related syllabus reference</a></p>`}},d={m02:e,m01:s,m03:t,m04:n,m08:a,m05:r,m06:o};export{d as default,s as m01,e as m02,t as m03,n as m04,r as m05,o as m06,a as m08};

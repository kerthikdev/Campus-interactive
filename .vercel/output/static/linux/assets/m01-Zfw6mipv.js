const e={"m01/overview/s1":{markdown:`# User & Group Management · Complete Reference

Your complete User & Group Management content in one guide. Read in order or use the contents list to jump to a section.

> [!IMPORTANT]
> Use a disposable training VM and keep a working administrator session open. Configuration examples are file contents, not shell commands. Review context and placeholders before using a command.
`,html:`<h3 id="theory-user-group-management-complete-reference">User &amp; Group Management · Complete Reference</h3><p>Your complete User &amp; Group Management content in one guide. Read in order or use the contents list to jump to a section.</p>
<aside class="theory-alert theory-alert--important"><strong><span aria-hidden="true">ⓘ</span> Important</strong><p>Use a disposable training VM and keep a working administrator session open. Configuration examples are file contents, not shell commands. Review context and placeholders before using a command.</p>
</aside>
`,headings:[{id:"theory-user-group-management-complete-reference",label:"User & Group Management · Complete Reference",depth:1}]},"m01/p1/s1":{markdown:`## 1. Linux users and groups — fundamentals

### 1.1 What is a Linux user?

A Linux user is an identity recognized by the operating system.

Linux uses user identities to determine which processes can access files, execute programs, interact with system resources, and perform administrative operations.

Every process runs with security credentials, including a user identity and one or more group identities.

For example, on an application server, you might have:

| User | Responsibility |
| --- | --- |
| root | System administration |
| ubuntu | Default login user on many Ubuntu cloud images |
| ec2-user | Default login user on many Amazon Linux images |
| deploy | Application deployments |
| developer1 | Developer access |
| nginx | Web server process on some distributions |
| backup | Backup operations |

Not every user is a person. Linux also uses accounts for applications, services, and automated jobs.
`,html:`<h3 id="theory-1-linux-users-and-groups-fundamentals">1. Linux users and groups — fundamentals</h3><h4 id="theory-1-1-what-is-a-linux-user">1.1 What is a Linux user?</h4><p>A Linux user is an identity recognized by the operating system.</p>
<p>Linux uses user identities to determine which processes can access files, execute programs, interact with system resources, and perform administrative operations.</p>
<p>Every process runs with security credentials, including a user identity and one or more group identities.</p>
<p>For example, on an application server, you might have:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>User</th>
<th>Responsibility</th>
</tr>
</thead>
<tbody><tr>
<td>root</td>
<td>System administration</td>
</tr>
<tr>
<td>ubuntu</td>
<td>Default login user on many Ubuntu cloud images</td>
</tr>
<tr>
<td>ec2-user</td>
<td>Default login user on many Amazon Linux images</td>
</tr>
<tr>
<td>deploy</td>
<td>Application deployments</td>
</tr>
<tr>
<td>developer1</td>
<td>Developer access</td>
</tr>
<tr>
<td>nginx</td>
<td>Web server process on some distributions</td>
</tr>
<tr>
<td>backup</td>
<td>Backup operations</td>
</tr>
</tbody></table>
</div>
<p>Not every user is a person. Linux also uses accounts for applications, services, and automated jobs.</p>
`,headings:[{id:"theory-1-linux-users-and-groups-fundamentals",label:"1. Linux users and groups — fundamentals",depth:2},{id:"theory-1-1-what-is-a-linux-user",label:"1.1 What is a Linux user?",depth:3}]},"m01/p1/s2":{markdown:`### 1.2 What is a Linux group?

A group is a collection of user identities that can share access to resources.

For example, suppose a company has three developers:
- alice
- bob
- charlie
All three need access to /srv/projects/webapp.

Instead of configuring access separately for every developer, create a group called developers, add the users, and assign group permissions to the project directory.

\`\`\`text
alice + bob + charlie -> developers group -> /srv/projects/webapp
\`\`\`

This model is useful for team collaboration, shared directories, service access, and operational role separation.
`,html:`<h3 id="theory-1-2-what-is-a-linux-group">1.2 What is a Linux group?</h3><p>A group is a collection of user identities that can share access to resources.</p>
<p>For example, suppose a company has three developers:</p>
<ul>
<li>alice</li>
<li>bob</li>
<li>charlie
All three need access to /srv/projects/webapp.</li>
</ul>
<p>Instead of configuring access separately for every developer, create a group called developers, add the users, and assign group permissions to the project directory.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice + bob + charlie -&gt; developers group -&gt; /srv/projects/webapp
</code></pre></figure>
<p>This model is useful for team collaboration, shared directories, service access, and operational role separation.</p>
`,headings:[{id:"theory-1-2-what-is-a-linux-group",label:"1.2 What is a Linux group?",depth:3}]},"m01/p1/s3":{markdown:`### 1.3 Types of Linux users

| Type | Description | Example |
| --- | --- | --- |
| Root user | Superuser with UID 0 | root |
| Regular user | Interactive human account | alice, deploy |
| System user | Account used by OS components or services | www-data, systemd-network |
| Service account | Identity dedicated to an application or automation | appsvc, backupsvc |

System and service accounts often have no interactive login shell and may not have usable passwords.
`,html:`<h3 id="theory-1-3-types-of-linux-users">1.3 Types of Linux users</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Type</th>
<th>Description</th>
<th>Example</th>
</tr>
</thead>
<tbody><tr>
<td>Root user</td>
<td>Superuser with UID 0</td>
<td>root</td>
</tr>
<tr>
<td>Regular user</td>
<td>Interactive human account</td>
<td>alice, deploy</td>
</tr>
<tr>
<td>System user</td>
<td>Account used by OS components or services</td>
<td>www-data, systemd-network</td>
</tr>
<tr>
<td>Service account</td>
<td>Identity dedicated to an application or automation</td>
<td>appsvc, backupsvc</td>
</tr>
</tbody></table>
</div>
<p>System and service accounts often have no interactive login shell and may not have usable passwords.</p>
`,headings:[{id:"theory-1-3-types-of-linux-users",label:"1.3 Types of Linux users",depth:3}]},"m01/p1/s4":{markdown:`### 1.4 Understanding UID and GID

Linux identifies users and groups numerically.
- UID (User ID): Numeric identity of a user.
- GID (Group ID): Numeric identity of a group.
Typical conventions on many modern Linux distributions:

| ID range | Common purpose |
| --- | --- |
| UID 0 | Root |
| UID 1–999 | Often reserved for system/service accounts |
| UID 1000+ | Often regular users |

These are conventions, not universal rules. Actual ranges are distribution-dependent and configurable in /etc/login.defs.

Example:

\`\`\`bash
id alice
\`\`\`

Possible output:

\`\`\`text
uid=1001(alice) gid=1001(alice) groups=1001(alice),2000(developers)
\`\`\`

Interpretation:
- 1001(alice) is the user's UID.
- 1001(alice) is the primary group.
- 2000(developers) is a supplementary group.
`,html:`<h3 id="theory-1-4-understanding-uid-and-gid">1.4 Understanding UID and GID</h3><p>Linux identifies users and groups numerically.</p>
<ul>
<li>UID (User ID): Numeric identity of a user.</li>
<li>GID (Group ID): Numeric identity of a group.
Typical conventions on many modern Linux distributions:</li>
</ul>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>ID range</th>
<th>Common purpose</th>
</tr>
</thead>
<tbody><tr>
<td>UID 0</td>
<td>Root</td>
</tr>
<tr>
<td>UID 1–999</td>
<td>Often reserved for system/service accounts</td>
</tr>
<tr>
<td>UID 1000+</td>
<td>Often regular users</td>
</tr>
</tbody></table>
</div>
<p>These are conventions, not universal rules. Actual ranges are distribution-dependent and configurable in /etc/login.defs.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id alice
</code></pre></figure>
<p>Possible output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>uid=1001(alice) gid=1001(alice) groups=1001(alice),2000(developers)
</code></pre></figure>
<p>Interpretation:</p>
<ul>
<li>1001(alice) is the user&#39;s UID.</li>
<li>1001(alice) is the primary group.</li>
<li>2000(developers) is a supplementary group.</li>
</ul>
`,headings:[{id:"theory-1-4-understanding-uid-and-gid",label:"1.4 Understanding UID and GID",depth:3}]},"m01/p1/s5":{markdown:`### 1.5 Primary vs supplementary groups

A user has one primary group identity and can belong to multiple supplementary groups.

The primary group normally determines the group assigned to newly created files, unless directory inheritance rules or other filesystem behavior override it.

Supplementary groups grant additional access.

Useful commands:

\`\`\`bash
whoami
id
id alice
groups
groups alice
getent passwd alice
getent group developers
\`\`\`

getent is especially useful in enterprise environments because user identities may come from LDAP, Active Directory integrations, or other NSS sources rather than local files.
`,html:`<h3 id="theory-1-5-primary-vs-supplementary-groups">1.5 Primary vs supplementary groups</h3><p>A user has one primary group identity and can belong to multiple supplementary groups.</p>
<p>The primary group normally determines the group assigned to newly created files, unless directory inheritance rules or other filesystem behavior override it.</p>
<p>Supplementary groups grant additional access.</p>
<p>Useful commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>whoami
id
id alice
groups
groups alice
getent passwd alice
getent group developers
</code></pre></figure>
<p>getent is especially useful in enterprise environments because user identities may come from LDAP, Active Directory integrations, or other NSS sources rather than local files.</p>
`,headings:[{id:"theory-1-5-primary-vs-supplementary-groups",label:"1.5 Primary vs supplementary groups",depth:3}]},"m01/p2/s1":{markdown:`## 2. Creating Linux users

### 2.1 The useradd command

useradd is a low-level utility used to create local user accounts.

Basic syntax:

\`\`\`bash
sudo useradd username
\`\`\`

Example:

\`\`\`bash
sudo useradd developer1
\`\`\`

Depending on the distribution and configuration, this may not create a home directory.

For a predictable interactive account:

\`\`\`bash
sudo useradd -m -s /bin/bash developer1
\`\`\`

Explanation:

| Option | Meaning |
| --- | --- |
| -m | Create a home directory |
| -s | Specify login shell |
| -d | Set custom home directory |
| -u | Specify UID |
| -g | Specify primary group |
| -G | Specify supplementary groups |
| -c | Set account description |
| -e | Set account expiration date |
| -r | Create a system account |

Verify:

\`\`\`bash
id developer1
getent passwd developer1
ls -ld /home/developer1
\`\`\`

Set a password:

\`\`\`bash
sudo passwd developer1
\`\`\`

The command prompts you to enter and confirm the password securely.
`,html:`<h3 id="theory-2-creating-linux-users">2. Creating Linux users</h3><h4 id="theory-2-1-the-useradd-command">2.1 The useradd command</h4><p>useradd is a low-level utility used to create local user accounts.</p>
<p>Basic syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd username
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd developer1
</code></pre></figure>
<p>Depending on the distribution and configuration, this may not create a home directory.</p>
<p>For a predictable interactive account:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd -m -s /bin/bash developer1
</code></pre></figure>
<p>Explanation:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Option</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>-m</td>
<td>Create a home directory</td>
</tr>
<tr>
<td>-s</td>
<td>Specify login shell</td>
</tr>
<tr>
<td>-d</td>
<td>Set custom home directory</td>
</tr>
<tr>
<td>-u</td>
<td>Specify UID</td>
</tr>
<tr>
<td>-g</td>
<td>Specify primary group</td>
</tr>
<tr>
<td>-G</td>
<td>Specify supplementary groups</td>
</tr>
<tr>
<td>-c</td>
<td>Set account description</td>
</tr>
<tr>
<td>-e</td>
<td>Set account expiration date</td>
</tr>
<tr>
<td>-r</td>
<td>Create a system account</td>
</tr>
</tbody></table>
</div>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id developer1
getent passwd developer1
ls -ld /home/developer1
</code></pre></figure>
<p>Set a password:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd developer1
</code></pre></figure>
<p>The command prompts you to enter and confirm the password securely.</p>
`,headings:[{id:"theory-2-creating-linux-users",label:"2. Creating Linux users",depth:2},{id:"theory-2-1-the-useradd-command",label:"2.1 The useradd command",depth:3}]},"m01/p2/s2":{markdown:`### 2.2 The adduser command

On Debian and Ubuntu, adduser is typically a higher-level, interactive utility.

Example:

\`\`\`bash
sudo adduser developer2
\`\`\`

It commonly handles home directory creation, password prompts, and account information.

On other distributions, adduser may simply be an alias or equivalent to useradd.

Production recommendation: For automation, use explicit useradd options or an idempotent configuration-management tool such as Ansible rather than relying on interactive prompts.
`,html:`<h3 id="theory-2-2-the-adduser-command">2.2 The adduser command</h3><p>On Debian and Ubuntu, adduser is typically a higher-level, interactive utility.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo adduser developer2
</code></pre></figure>
<p>It commonly handles home directory creation, password prompts, and account information.</p>
<p>On other distributions, adduser may simply be an alias or equivalent to useradd.</p>
<p>Production recommendation: For automation, use explicit useradd options or an idempotent configuration-management tool such as Ansible rather than relying on interactive prompts.</p>
`,headings:[{id:"theory-2-2-the-adduser-command",label:"2.2 The adduser command",depth:3}]},"m01/p2/s3":{markdown:`### 2.3 Creating a user with a custom UID

\`\`\`bash
sudo useradd -m -u 1500 -s /bin/bash appadmin
\`\`\`

Verify:

\`\`\`bash
id appadmin
\`\`\`

Expected UID:

\`\`\`text
uid=1500(appadmin)
\`\`\`

Do not assign an existing UID accidentally. Duplicate UIDs can cause unexpected privilege sharing.
`,html:`<h3 id="theory-2-3-creating-a-user-with-a-custom-uid">2.3 Creating a user with a custom UID</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd -m -u 1500 -s /bin/bash appadmin
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id appadmin
</code></pre></figure>
<p>Expected UID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>uid=1500(appadmin)
</code></pre></figure>
<p>Do not assign an existing UID accidentally. Duplicate UIDs can cause unexpected privilege sharing.</p>
`,headings:[{id:"theory-2-3-creating-a-user-with-a-custom-uid",label:"2.3 Creating a user with a custom UID",depth:3}]},"m01/p2/s4":{markdown:"### 2.4 Creating a user with a custom home directory\n\n```bash\nsudo useradd  -m  -d /srv/home/deployer  -s /bin/bash  deployer\n```\n\nCheck:\n\n```bash\ngetent passwd deployer\nls -ld /srv/home/deployer\n```\n",html:`<h3 id="theory-2-4-creating-a-user-with-a-custom-home-directory">2.4 Creating a user with a custom home directory</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd  -m  -d /srv/home/deployer  -s /bin/bash  deployer
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd deployer
ls -ld /srv/home/deployer
</code></pre></figure>
`,headings:[{id:"theory-2-4-creating-a-user-with-a-custom-home-directory",label:"2.4 Creating a user with a custom home directory",depth:3}]},"m01/p2/s5":{markdown:`### 2.5 Creating a user without an interactive shell

For a service identity:

\`\`\`bash
sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  appsvc
\`\`\`

Some distributions locate nologin at /sbin/nologin; verify using:

\`\`\`bash
command -v nologin
\`\`\`

A non-login shell helps prevent ordinary interactive sessions, but it is not a complete security boundary. The account may still run processes through services or privileged execution mechanisms.
`,html:`<h3 id="theory-2-5-creating-a-user-without-an-interactive-shell">2.5 Creating a user without an interactive shell</h3><p>For a service identity:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  appsvc
</code></pre></figure>
<p>Some distributions locate nologin at /sbin/nologin; verify using:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v nologin
</code></pre></figure>
<p>A non-login shell helps prevent ordinary interactive sessions, but it is not a complete security boundary. The account may still run processes through services or privileged execution mechanisms.</p>
`,headings:[{id:"theory-2-5-creating-a-user-without-an-interactive-shell",label:"2.5 Creating a user without an interactive shell",depth:3}]},"m01/p3/s1":{markdown:`## 3. Modifying and deleting users

### 3.1 Modify an existing user

Use usermod.

Change login shell:

\`\`\`bash
sudo usermod -s /bin/bash developer1
\`\`\`

Change account description:

\`\`\`bash
sudo usermod -c "Backend Developer" developer1
\`\`\`

Change home directory and move existing home contents:

\`\`\`bash
sudo usermod -d /home/dev1 -m developer1
\`\`\`

Change UID:

\`\`\`bash
sudo usermod -u 1600 developer1
\`\`\`

> [!WARNING]
> Changes to account IDs require an ownership migration plan.

Changing a UID or GID on an established system can affect file ownership, running processes, mounted volumes, NFS access, and application permissions. Plan the migration and audit affected files before changing IDs.
`,html:`<h3 id="theory-3-modifying-and-deleting-users">3. Modifying and deleting users</h3><h4 id="theory-3-1-modify-an-existing-user">3.1 Modify an existing user</h4><p>Use usermod.</p>
<p>Change login shell:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -s /bin/bash developer1
</code></pre></figure>
<p>Change account description:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -c &quot;Backend Developer&quot; developer1
</code></pre></figure>
<p>Change home directory and move existing home contents:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -d /home/dev1 -m developer1
</code></pre></figure>
<p>Change UID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -u 1600 developer1
</code></pre></figure>
<aside class="theory-alert theory-alert--warning"><strong><span aria-hidden="true">⚠</span> Warning</strong><p>Changes to account IDs require an ownership migration plan.</p>
</aside>
<p>Changing a UID or GID on an established system can affect file ownership, running processes, mounted volumes, NFS access, and application permissions. Plan the migration and audit affected files before changing IDs.</p>
`,headings:[{id:"theory-3-modifying-and-deleting-users",label:"3. Modifying and deleting users",depth:2},{id:"theory-3-1-modify-an-existing-user",label:"3.1 Modify an existing user",depth:3}]},"m01/p3/s2":{markdown:`### 3.2 Lock a user account

\`\`\`bash
sudo passwd -l developer1
\`\`\`

Or:

\`\`\`bash
sudo usermod -L developer1
\`\`\`

These operations lock password authentication. They do not necessarily disable SSH public-key authentication or every other login method.

For an account that must be fully deactivated, also review account expiration, SSH keys, active sessions, scheduled jobs, and other authentication methods.

Set account expiration to a past date:

\`\`\`bash
sudo usermod --expiredate 1 developer1
\`\`\`

Inspect status:

\`\`\`bash
sudo passwd -S developer1
sudo chage -l developer1
\`\`\`

Unlock the password:

\`\`\`bash
sudo passwd -u developer1
\`\`\`

Only unlock an account when its password state and access permissions are appropriate.
`,html:`<h3 id="theory-3-2-lock-a-user-account">3.2 Lock a user account</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -l developer1
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -L developer1
</code></pre></figure>
<p>These operations lock password authentication. They do not necessarily disable SSH public-key authentication or every other login method.</p>
<p>For an account that must be fully deactivated, also review account expiration, SSH keys, active sessions, scheduled jobs, and other authentication methods.</p>
<p>Set account expiration to a past date:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod --expiredate 1 developer1
</code></pre></figure>
<p>Inspect status:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -S developer1
sudo chage -l developer1
</code></pre></figure>
<p>Unlock the password:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -u developer1
</code></pre></figure>
<p>Only unlock an account when its password state and access permissions are appropriate.</p>
`,headings:[{id:"theory-3-2-lock-a-user-account",label:"3.2 Lock a user account",depth:3}]},"m01/p3/s3":{markdown:`### 3.3 Delete a user

Delete the account but retain its home directory:

\`\`\`bash
sudo userdel developer1
\`\`\`

Delete the account and its home directory/mail spool:

\`\`\`bash
sudo userdel -r developer1
\`\`\`

Before deleting a production account, review active processes and files:

\`\`\`bash
pgrep -u developer1 -a
sudo find /srv -xdev -user developer1 -print
\`\`\`

The find example checks /srv on its current filesystem. Other mounted filesystems require separate checks.

Deleting a user does not automatically remove every file owned by its UID across the system.

Real-world offboarding workflow: Disable access first, revoke SSH keys and tokens, terminate sessions as appropriate, transfer owned resources, preserve required audit evidence, and then delete the account according to company policy.
`,html:`<h3 id="theory-3-3-delete-a-user">3.3 Delete a user</h3><p>Delete the account but retain its home directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo userdel developer1
</code></pre></figure>
<p>Delete the account and its home directory/mail spool:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo userdel -r developer1
</code></pre></figure>
<p>Before deleting a production account, review active processes and files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep -u developer1 -a
sudo find /srv -xdev -user developer1 -print
</code></pre></figure>
<p>The find example checks /srv on its current filesystem. Other mounted filesystems require separate checks.</p>
<p>Deleting a user does not automatically remove every file owned by its UID across the system.</p>
<p>Real-world offboarding workflow: Disable access first, revoke SSH keys and tokens, terminate sessions as appropriate, transfer owned resources, preserve required audit evidence, and then delete the account according to company policy.</p>
`,headings:[{id:"theory-3-3-delete-a-user",label:"3.3 Delete a user",depth:3}]},"m01/p4/s1":{markdown:`## 4. Group management

### 4.1 Create a group

\`\`\`bash
sudo groupadd developers
\`\`\`

Verify:

\`\`\`bash
getent group developers
\`\`\`

Example output:

\`\`\`text
developers:x:2000:
\`\`\`

The GID is an example; the system normally allocates the next available group ID.

Create a group with a specific GID:

\`\`\`bash
sudo groupadd -g 2500 devops
\`\`\`
`,html:`<h3 id="theory-4-group-management">4. Group management</h3><h4 id="theory-4-1-create-a-group">4.1 Create a group</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupadd developers
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group developers
</code></pre></figure>
<p>Example output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>developers:x:2000:
</code></pre></figure>
<p>The GID is an example; the system normally allocates the next available group ID.</p>
<p>Create a group with a specific GID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupadd -g 2500 devops
</code></pre></figure>
`,headings:[{id:"theory-4-group-management",label:"4. Group management",depth:2},{id:"theory-4-1-create-a-group",label:"4.1 Create a group",depth:3}]},"m01/p4/s2":{markdown:`### 4.2 Add users to groups

\`\`\`bash
sudo usermod -aG developers alice
\`\`\`

The flags mean:
- -a: Append.
- -G: Specify supplementary groups.
Critical: Use -aG when adding a supplementary group without removing the user's existing supplementary memberships.

Using usermod -G without -a replaces the user's supplementary group list.

Add multiple users:

\`\`\`bash
sudo usermod -aG developers alice
sudo usermod -aG developers bob
sudo usermod -aG developers charlie
\`\`\`

Verify:

\`\`\`bash
id alice
groups alice
getent group developers
\`\`\`

New group membership generally takes effect when a user starts a new login session. Existing processes can retain their previous credentials.
`,html:`<h3 id="theory-4-2-add-users-to-groups">4.2 Add users to groups</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG developers alice
</code></pre></figure>
<p>The flags mean:</p>
<ul>
<li>-a: Append.</li>
<li>-G: Specify supplementary groups.
Critical: Use -aG when adding a supplementary group without removing the user&#39;s existing supplementary memberships.</li>
</ul>
<p>Using usermod -G without -a replaces the user&#39;s supplementary group list.</p>
<p>Add multiple users:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG developers alice
sudo usermod -aG developers bob
sudo usermod -aG developers charlie
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id alice
groups alice
getent group developers
</code></pre></figure>
<p>New group membership generally takes effect when a user starts a new login session. Existing processes can retain their previous credentials.</p>
`,headings:[{id:"theory-4-2-add-users-to-groups",label:"4.2 Add users to groups",depth:3}]},"m01/p4/s3":{markdown:`### 4.3 Remove a user from a group

On Debian/Ubuntu:

\`\`\`bash
sudo deluser alice developers
\`\`\`

Where available:

\`\`\`bash
sudo gpasswd -d alice developers
\`\`\`

Do not use these commands to remove a user's primary group. Primary group changes require usermod -g and a valid replacement group.
`,html:`<h3 id="theory-4-3-remove-a-user-from-a-group">4.3 Remove a user from a group</h3><p>On Debian/Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo deluser alice developers
</code></pre></figure>
<p>Where available:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo gpasswd -d alice developers
</code></pre></figure>
<p>Do not use these commands to remove a user&#39;s primary group. Primary group changes require usermod -g and a valid replacement group.</p>
`,headings:[{id:"theory-4-3-remove-a-user-from-a-group",label:"4.3 Remove a user from a group",depth:3}]},"m01/p4/s4":{markdown:`### 4.4 Change a primary group

\`\`\`bash
sudo usermod -g developers alice
\`\`\`

This changes the primary GID recorded for the user, but does not automatically repair every existing file's group ownership.
`,html:`<h3 id="theory-4-4-change-a-primary-group">4.4 Change a primary group</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -g developers alice
</code></pre></figure>
<p>This changes the primary GID recorded for the user, but does not automatically repair every existing file&#39;s group ownership.</p>
`,headings:[{id:"theory-4-4-change-a-primary-group",label:"4.4 Change a primary group",depth:3}]},"m01/p4/s5":{markdown:`### 4.5 Rename or delete groups

Rename:

\`\`\`bash
sudo groupmod -n engineering developers
\`\`\`

Delete:

\`\`\`bash
sudo groupdel engineering
\`\`\`

A group cannot normally be deleted while it remains the primary group of a local user.
`,html:`<h3 id="theory-4-5-rename-or-delete-groups">4.5 Rename or delete groups</h3><p>Rename:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupmod -n engineering developers
</code></pre></figure>
<p>Delete:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupdel engineering
</code></pre></figure>
<p>A group cannot normally be deleted while it remains the primary group of a local user.</p>
`,headings:[{id:"theory-4-5-rename-or-delete-groups",label:"4.5 Rename or delete groups",depth:3}]},"m01/p4/s6":{markdown:`### 4.6 Shared team directory

Create the shared directory:

\`\`\`bash
sudo mkdir -p /srv/projects/webapp
sudo chown root:developers /srv/projects/webapp
sudo chmod 2770 /srv/projects/webapp
\`\`\`

Why 2770?
- Owner: read, write, execute.
- Group: read, write, execute.
- Others: no access.
- Setgid bit: new files and subdirectories inherit the directory's group, subject to filesystem behavior.
Verify:

\`\`\`bash
ls -ld /srv/projects/webapp
\`\`\`

Expected permission pattern:

\`\`\`text
drwxrws--- root developers ...
\`\`\`

The setgid bit handles group inheritance, but it does not guarantee group write permission on every new file. A suitable umask or default ACL may also be necessary.

For a collaboration directory, you can configure default ACLs where supported:

\`\`\`bash
sudo setfacl -m g:developers:rwx /srv/projects/webapp
sudo setfacl -d -m g:developers:rwx /srv/projects/webapp
\`\`\`

Check:

\`\`\`bash
getfacl /srv/projects/webapp
\`\`\`
`,html:`<h3 id="theory-4-6-shared-team-directory">4.6 Shared team directory</h3><p>Create the shared directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /srv/projects/webapp
sudo chown root:developers /srv/projects/webapp
sudo chmod 2770 /srv/projects/webapp
</code></pre></figure>
<p>Why 2770?</p>
<ul>
<li>Owner: read, write, execute.</li>
<li>Group: read, write, execute.</li>
<li>Others: no access.</li>
<li>Setgid bit: new files and subdirectories inherit the directory&#39;s group, subject to filesystem behavior.
Verify:</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /srv/projects/webapp
</code></pre></figure>
<p>Expected permission pattern:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>drwxrws--- root developers ...
</code></pre></figure>
<p>The setgid bit handles group inheritance, but it does not guarantee group write permission on every new file. A suitable umask or default ACL may also be necessary.</p>
<p>For a collaboration directory, you can configure default ACLs where supported:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo setfacl -m g:developers:rwx /srv/projects/webapp
sudo setfacl -d -m g:developers:rwx /srv/projects/webapp
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl /srv/projects/webapp
</code></pre></figure>
`,headings:[{id:"theory-4-6-shared-team-directory",label:"4.6 Shared team directory",depth:3}]},"m01/p5/s1":{markdown:`## 5. Understanding Linux user and group configuration files

Linux local identity management relies primarily on four files.

\`\`\`text
/etc/passwd
\`\`\`

Stores local user account records, UID, primary GID, home directory and login shell.

\`\`\`text
/etc/shadow
\`\`\`

Stores password hashes and password aging information.

\`\`\`text
/etc/group
\`\`\`

Stores local group definitions and supplementary member lists.

\`\`\`text
/etc/gshadow
\`\`\`

Stores protected group information, including group administrators and group password fields.

### 5.1 /etc/passwd explained

Inspect:

\`\`\`bash
cat /etc/passwd
\`\`\`

Example entry:

\`\`\`text
alice:x:1001:1001:Alice Developer:/home/alice:/bin/bash
\`\`\`

Each entry contains seven colon-separated fields.

| Field | Example | Meaning |
| --- | --- | --- |
| 1 | alice | Username |
| 2 | x | Password hash stored separately |
| 3 | 1001 | UID |
| 4 | 1001 | Primary GID |
| 5 | Alice Developer | GECOS/comment |
| 6 | /home/alice | Home directory |
| 7 | /bin/bash | Login shell |

The x does not represent the password. It indicates that password information is normally maintained in /etc/shadow.

Useful commands:

\`\`\`bash
getent passwd alice
getent passwd
\`\`\`

To list usernames from the local passwd file:

\`\`\`bash
cut -d: -f1 /etc/passwd
\`\`\`

To find accounts with UID 0 in the local file:

\`\`\`bash
awk -F: '$3 == 0 {print $1}' /etc/passwd
\`\`\`

Usually, only root should have UID 0.
`,html:`<h3 id="theory-5-understanding-linux-user-and-group-configuration-files">5. Understanding Linux user and group configuration files</h3><p>Linux local identity management relies primarily on four files.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/passwd
</code></pre></figure>
<p>Stores local user account records, UID, primary GID, home directory and login shell.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/shadow
</code></pre></figure>
<p>Stores password hashes and password aging information.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/group
</code></pre></figure>
<p>Stores local group definitions and supplementary member lists.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/gshadow
</code></pre></figure>
<p>Stores protected group information, including group administrators and group password fields.</p>
<h4 id="theory-5-1-etc-passwd-explained">5.1 /etc/passwd explained</h4><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/passwd
</code></pre></figure>
<p>Example entry:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice:x:1001:1001:Alice Developer:/home/alice:/bin/bash
</code></pre></figure>
<p>Each entry contains seven colon-separated fields.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Example</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>alice</td>
<td>Username</td>
</tr>
<tr>
<td>2</td>
<td>x</td>
<td>Password hash stored separately</td>
</tr>
<tr>
<td>3</td>
<td>1001</td>
<td>UID</td>
</tr>
<tr>
<td>4</td>
<td>1001</td>
<td>Primary GID</td>
</tr>
<tr>
<td>5</td>
<td>Alice Developer</td>
<td>GECOS/comment</td>
</tr>
<tr>
<td>6</td>
<td>/home/alice</td>
<td>Home directory</td>
</tr>
<tr>
<td>7</td>
<td>/bin/bash</td>
<td>Login shell</td>
</tr>
</tbody></table>
</div>
<p>The x does not represent the password. It indicates that password information is normally maintained in /etc/shadow.</p>
<p>Useful commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd alice
getent passwd
</code></pre></figure>
<p>To list usernames from the local passwd file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cut -d: -f1 /etc/passwd
</code></pre></figure>
<p>To find accounts with UID 0 in the local file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>awk -F: &#39;$3 == 0 {print $1}&#39; /etc/passwd
</code></pre></figure>
<p>Usually, only root should have UID 0.</p>
`,headings:[{id:"theory-5-understanding-linux-user-and-group-configuration-files",label:"5. Understanding Linux user and group configuration files",depth:2},{id:"theory-5-1-etc-passwd-explained",label:"5.1 /etc/passwd explained",depth:3}]},"m01/p5/s2":{markdown:`### 5.2 /etc/shadow explained

Inspect account information with:

\`\`\`bash
sudo getent shadow alice
\`\`\`

Or:

\`\`\`bash
sudo grep '^alice:' /etc/shadow
\`\`\`

Example, with the password hash shortened for illustration:

\`\`\`text
alice:$y$j9T$...:20700:0:90:7:14::
\`\`\`

The nine fields are:

| Field | Meaning |
| --- | --- |
| 1 | Username |
| 2 | Password hash or password-state marker |
| 3 | Last password change, in days since Unix epoch |
| 4 | Minimum days between password changes |
| 5 | Maximum password age |
| 6 | Warning period before expiration |
| 7 | Inactivity period after password expiration |
| 8 | Account expiration date |
| 9 | Reserved |

Password hashes are not plaintext passwords. Linux typically uses a password hashing scheme selected by the system's authentication configuration.

Examples of password hash prefixes include:
- $y$ — yescrypt on systems supporting that format.
- $6$ — SHA-512 crypt.
- $5$ — SHA-256 crypt.
Hash format support depends on the distribution and authentication libraries.

Common password-field markers include ! and *, which generally indicate that ordinary Unix password authentication cannot succeed using that field.

Security: Do not copy actual shadow entries into GitHub repositories, tickets, chat messages, or application logs. Password hashes are sensitive authentication material.
`,html:`<h3 id="theory-5-2-etc-shadow-explained">5.2 /etc/shadow explained</h3><p>Inspect account information with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo getent shadow alice
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo grep &#39;^alice:&#39; /etc/shadow
</code></pre></figure>
<p>Example, with the password hash shortened for illustration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice:$y$j9T$...:20700:0:90:7:14::
</code></pre></figure>
<p>The nine fields are:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>Username</td>
</tr>
<tr>
<td>2</td>
<td>Password hash or password-state marker</td>
</tr>
<tr>
<td>3</td>
<td>Last password change, in days since Unix epoch</td>
</tr>
<tr>
<td>4</td>
<td>Minimum days between password changes</td>
</tr>
<tr>
<td>5</td>
<td>Maximum password age</td>
</tr>
<tr>
<td>6</td>
<td>Warning period before expiration</td>
</tr>
<tr>
<td>7</td>
<td>Inactivity period after password expiration</td>
</tr>
<tr>
<td>8</td>
<td>Account expiration date</td>
</tr>
<tr>
<td>9</td>
<td>Reserved</td>
</tr>
</tbody></table>
</div>
<p>Password hashes are not plaintext passwords. Linux typically uses a password hashing scheme selected by the system&#39;s authentication configuration.</p>
<p>Examples of password hash prefixes include:</p>
<ul>
<li>$y$ — yescrypt on systems supporting that format.</li>
<li>$6$ — SHA-512 crypt.</li>
<li>$5$ — SHA-256 crypt.
Hash format support depends on the distribution and authentication libraries.</li>
</ul>
<p>Common password-field markers include ! and *, which generally indicate that ordinary Unix password authentication cannot succeed using that field.</p>
<p>Security: Do not copy actual shadow entries into GitHub repositories, tickets, chat messages, or application logs. Password hashes are sensitive authentication material.</p>
`,headings:[{id:"theory-5-2-etc-shadow-explained",label:"5.2 /etc/shadow explained",depth:3}]},"m01/p5/s3":{markdown:`### 5.3 /etc/group explained

Example:

\`\`\`text
developers:x:2000:alice,bob,charlie
\`\`\`

Four fields:

| Field | Meaning |
| --- | --- |
| 1 | Group name |
| 2 | Password placeholder |
| 3 | GID |
| 4 | Supplementary group members |

A user whose primary GID matches the group's GID may not appear in the final member list.

Therefore, use id username to check a user's effective group memberships rather than relying exclusively on the member list.
`,html:`<h3 id="theory-5-3-etc-group-explained">5.3 /etc/group explained</h3><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>developers:x:2000:alice,bob,charlie
</code></pre></figure>
<p>Four fields:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>Group name</td>
</tr>
<tr>
<td>2</td>
<td>Password placeholder</td>
</tr>
<tr>
<td>3</td>
<td>GID</td>
</tr>
<tr>
<td>4</td>
<td>Supplementary group members</td>
</tr>
</tbody></table>
</div>
<p>A user whose primary GID matches the group&#39;s GID may not appear in the final member list.</p>
<p>Therefore, use id username to check a user&#39;s effective group memberships rather than relying exclusively on the member list.</p>
`,headings:[{id:"theory-5-3-etc-group-explained",label:"5.3 /etc/group explained",depth:3}]},"m01/p5/s4":{markdown:`### 5.4 /etc/gshadow explained

Example structure:

\`\`\`text
developers:!:alice:bob,charlie
\`\`\`

The four fields are:
1. Group name.
2. Group password field.
3. Group administrators.
4. Group members.
Group passwords are rarely needed in modern administration. Avoid relying on shared group passwords for access control.
`,html:`<h3 id="theory-5-4-etc-gshadow-explained">5.4 /etc/gshadow explained</h3><p>Example structure:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>developers:!:alice:bob,charlie
</code></pre></figure>
<p>The four fields are:</p>
<ol>
<li>Group name.</li>
<li>Group password field.</li>
<li>Group administrators.</li>
<li>Group members.
Group passwords are rarely needed in modern administration. Avoid relying on shared group passwords for access control.</li>
</ol>
`,headings:[{id:"theory-5-4-etc-gshadow-explained",label:"5.4 /etc/gshadow explained",depth:3}]},"m01/p5/s5":{markdown:`### 5.5 Safe editing and validation

Do not casually edit identity files using a text editor. Malformed entries can break authentication or privilege management.

Use:

\`\`\`bash
sudo vipw
sudo vipw -s
sudo vigr
sudo vigr -s
\`\`\`

These tools provide safer editing workflows and locking for the respective files.

Check consistency:

\`\`\`bash
sudo pwck
sudo grpck
\`\`\`

On production servers, take a suitable backup and ensure you have a recovery path before changing authentication configuration.
`,html:`<h3 id="theory-5-5-safe-editing-and-validation">5.5 Safe editing and validation</h3><p>Do not casually edit identity files using a text editor. Malformed entries can break authentication or privilege management.</p>
<p>Use:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo vipw
sudo vipw -s
sudo vigr
sudo vigr -s
</code></pre></figure>
<p>These tools provide safer editing workflows and locking for the respective files.</p>
<p>Check consistency:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pwck
sudo grpck
</code></pre></figure>
<p>On production servers, take a suitable backup and ensure you have a recovery path before changing authentication configuration.</p>
`,headings:[{id:"theory-5-5-safe-editing-and-validation",label:"5.5 Safe editing and validation",depth:3}]},"m01/p6/s1":{markdown:`## 6. Password management

Password management involves setting passwords, controlling expiration, enforcing quality requirements, and safely recovering access.

### 6.1 Set or change passwords

Set another user's password:

\`\`\`bash
sudo passwd alice
\`\`\`

Change your own password:

\`\`\`bash
passwd
\`\`\`

Check password status:

\`\`\`bash
sudo passwd -S alice
\`\`\`

Example:

\`\`\`text
alice P 11/13/2026 0 90 7 -1
\`\`\`

The exact output format and values depend on the distribution.
`,html:`<h3 id="theory-6-password-management">6. Password management</h3><p>Password management involves setting passwords, controlling expiration, enforcing quality requirements, and safely recovering access.</p>
<h4 id="theory-6-1-set-or-change-passwords">6.1 Set or change passwords</h4><p>Set another user&#39;s password:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd alice
</code></pre></figure>
<p>Change your own password:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>passwd
</code></pre></figure>
<p>Check password status:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -S alice
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice P 11/13/2026 0 90 7 -1
</code></pre></figure>
<p>The exact output format and values depend on the distribution.</p>
`,headings:[{id:"theory-6-password-management",label:"6. Password management",depth:2},{id:"theory-6-1-set-or-change-passwords",label:"6.1 Set or change passwords",depth:3}]},"m01/p6/s2":{markdown:`### 6.2 Force a password change at next login

\`\`\`bash
sudo chage -d 0 alice
\`\`\`

Or:

\`\`\`bash
sudo passwd -e alice
\`\`\`

This is useful when an administrator has assigned a temporary password.
`,html:`<h3 id="theory-6-2-force-a-password-change-at-next-login">6.2 Force a password change at next login</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chage -d 0 alice
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -e alice
</code></pre></figure>
<p>This is useful when an administrator has assigned a temporary password.</p>
`,headings:[{id:"theory-6-2-force-a-password-change-at-next-login",label:"6.2 Force a password change at next login",depth:3}]},"m01/p6/s3":{markdown:`### 6.3 Configure password aging

Use chage.

\`\`\`bash
sudo chage  -m 1  -M 90  -W 14  -I 14  alice
\`\`\`

Explanation:

| Option | Meaning | Example |
| --- | --- | --- |
| -m | Minimum days between changes | 1 |
| -M | Maximum password age | 90 |
| -W | Warning days | 14 |
| -I | Inactivity days after password expiration | 14 |
| -E | Account expiration date | 2027-12-31 |
| -d | Last password change | 0 to force change |
| -l | Display aging information | — |

Check:

\`\`\`bash
sudo chage -l alice
\`\`\`

Example output:

\`\`\`text
Last password change       : Nov 13, 2026
Password expires           : Feb 11, 2027
Password inactive          : Feb 25, 2027
Account expires            : never
Minimum days between change: 1
Maximum days between change: 90
Days of warning            : 14
\`\`\`

These values illustrate a 90-day password lifetime; they are not universal recommendations.

Modern password security guidance generally favors long, unique passwords, breached-password screening, and MFA over arbitrary periodic password changes. Enforce expiration when your organization's policy, regulatory requirements, or a specific security event justifies it.
`,html:`<h3 id="theory-6-3-configure-password-aging">6.3 Configure password aging</h3><p>Use chage.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chage  -m 1  -M 90  -W 14  -I 14  alice
</code></pre></figure>
<p>Explanation:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Option</th>
<th>Meaning</th>
<th>Example</th>
</tr>
</thead>
<tbody><tr>
<td>-m</td>
<td>Minimum days between changes</td>
<td>1</td>
</tr>
<tr>
<td>-M</td>
<td>Maximum password age</td>
<td>90</td>
</tr>
<tr>
<td>-W</td>
<td>Warning days</td>
<td>14</td>
</tr>
<tr>
<td>-I</td>
<td>Inactivity days after password expiration</td>
<td>14</td>
</tr>
<tr>
<td>-E</td>
<td>Account expiration date</td>
<td>2027-12-31</td>
</tr>
<tr>
<td>-d</td>
<td>Last password change</td>
<td>0 to force change</td>
</tr>
<tr>
<td>-l</td>
<td>Display aging information</td>
<td>—</td>
</tr>
</tbody></table>
</div>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chage -l alice
</code></pre></figure>
<p>Example output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Last password change       : Nov 13, 2026
Password expires           : Feb 11, 2027
Password inactive          : Feb 25, 2027
Account expires            : never
Minimum days between change: 1
Maximum days between change: 90
Days of warning            : 14
</code></pre></figure>
<p>These values illustrate a 90-day password lifetime; they are not universal recommendations.</p>
<p>Modern password security guidance generally favors long, unique passwords, breached-password screening, and MFA over arbitrary periodic password changes. Enforce expiration when your organization&#39;s policy, regulatory requirements, or a specific security event justifies it.</p>
`,headings:[{id:"theory-6-3-configure-password-aging",label:"6.3 Configure password aging",depth:3}]},"m01/p6/s4":{markdown:`### 6.4 /etc/login.defs

This file contains defaults used by various account-management utilities.

Inspect:

\`\`\`bash
sudo grep -E  '^(PASS_MAX_DAYS|PASS_MIN_DAYS|PASS_WARN_AGE|UID_MIN|UID_MAX|UMASK)'  /etc/login.defs
\`\`\`

Example:

\`\`\`text
PASS_MAX_DAYS 99999
PASS_MIN_DAYS 0
PASS_WARN_AGE 7
UID_MIN 1000
UID_MAX 60000
UMASK 022
\`\`\`

These are example values.

Important distinction: login.defs is not a complete password policy engine. Password complexity and authentication rules are generally enforced through PAM and related components.

Changes to password aging defaults often affect newly created accounts rather than retroactively changing existing accounts.
`,html:`<h3 id="theory-6-4-etc-login-defs">6.4 /etc/login.defs</h3><p>This file contains defaults used by various account-management utilities.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo grep -E  &#39;^(PASS_MAX_DAYS|PASS_MIN_DAYS|PASS_WARN_AGE|UID_MIN|UID_MAX|UMASK)&#39;  /etc/login.defs
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>PASS_MAX_DAYS 99999
PASS_MIN_DAYS 0
PASS_WARN_AGE 7
UID_MIN 1000
UID_MAX 60000
UMASK 022
</code></pre></figure>
<p>These are example values.</p>
<p>Important distinction: login.defs is not a complete password policy engine. Password complexity and authentication rules are generally enforced through PAM and related components.</p>
<p>Changes to password aging defaults often affect newly created accounts rather than retroactively changing existing accounts.</p>
`,headings:[{id:"theory-6-4-etc-login-defs",label:"6.4 /etc/login.defs",depth:3}]},"m01/p7/s1":{markdown:`## 7. Password complexity and PAM

### 7.1 What is PAM?

PAM stands for Pluggable Authentication Modules.

PAM provides a configurable framework used by many Linux applications to perform authentication, account checks, password changes, and session setup.

Applications can include:
- login
- sudo
- su
- sshd when configured to use PAM
- passwd
A simplified authentication flow:

\`\`\`text
Login request -> application -> PAM service -> authentication/account checks -> session
\`\`\`

PAM modules are divided into management groups:

| Group | Purpose |
| --- | --- |
| auth | Authenticate the user |
| account | Determine whether account access is allowed |
| password | Manage password changes |
| session | Perform session setup and cleanup |
`,html:`<h3 id="theory-7-password-complexity-and-pam">7. Password complexity and PAM</h3><h4 id="theory-7-1-what-is-pam">7.1 What is PAM?</h4><p>PAM stands for Pluggable Authentication Modules.</p>
<p>PAM provides a configurable framework used by many Linux applications to perform authentication, account checks, password changes, and session setup.</p>
<p>Applications can include:</p>
<ul>
<li>login</li>
<li>sudo</li>
<li>su</li>
<li>sshd when configured to use PAM</li>
<li>passwd
A simplified authentication flow:</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Login request -&gt; application -&gt; PAM service -&gt; authentication/account checks -&gt; session
</code></pre></figure>
<p>PAM modules are divided into management groups:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Group</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>auth</td>
<td>Authenticate the user</td>
</tr>
<tr>
<td>account</td>
<td>Determine whether account access is allowed</td>
</tr>
<tr>
<td>password</td>
<td>Manage password changes</td>
</tr>
<tr>
<td>session</td>
<td>Perform session setup and cleanup</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-7-password-complexity-and-pam",label:"7. Password complexity and PAM",depth:2},{id:"theory-7-1-what-is-pam",label:"7.1 What is PAM?",depth:3}]},"m01/p7/s2":{markdown:`### 7.2 Password quality with pam_pwquality

On Ubuntu, a typical package is:

\`\`\`bash
sudo apt update
sudo apt install libpam-pwquality
\`\`\`

On RHEL-family distributions, the package is commonly:

\`\`\`bash
sudo dnf install libpwquality
\`\`\`

Package availability varies.

The policy may be configured in:

\`\`\`text
/etc/security/pwquality.conf
\`\`\`

Example policy:

\`\`\`ini
minlen = 14
minclass = 3
maxrepeat = 3
\`\`\`

These settings specify a minimum length, a minimum number of character classes, and a limit on repeated characters.

They are examples, not necessarily the strongest policy for every organization. Longer passphrases, compromised-password screening, and MFA can provide better protection than complexity rules alone.

The relevant PAM password stack must actually invoke pam_pwquality.so for the policy to take effect.

On Ubuntu, inspect:

\`\`\`bash
sudo grep -n pwquality /etc/pam.d/common-password
\`\`\`

On RHEL-family systems, authentication configuration is often managed through authselect.

Do not directly overwrite generated PAM configuration files on an authselect-managed system. Use the supported profile mechanism.
`,html:`<h3 id="theory-7-2-password-quality-with-pampwquality">7.2 Password quality with pam_pwquality</h3><p>On Ubuntu, a typical package is:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
sudo apt install libpam-pwquality
</code></pre></figure>
<p>On RHEL-family distributions, the package is commonly:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install libpwquality
</code></pre></figure>
<p>Package availability varies.</p>
<p>The policy may be configured in:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/security/pwquality.conf
</code></pre></figure>
<p>Example policy:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>minlen = 14
minclass = 3
maxrepeat = 3
</code></pre></figure>
<p>These settings specify a minimum length, a minimum number of character classes, and a limit on repeated characters.</p>
<p>They are examples, not necessarily the strongest policy for every organization. Longer passphrases, compromised-password screening, and MFA can provide better protection than complexity rules alone.</p>
<p>The relevant PAM password stack must actually invoke pam_pwquality.so for the policy to take effect.</p>
<p>On Ubuntu, inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo grep -n pwquality /etc/pam.d/common-password
</code></pre></figure>
<p>On RHEL-family systems, authentication configuration is often managed through authselect.</p>
<p>Do not directly overwrite generated PAM configuration files on an authselect-managed system. Use the supported profile mechanism.</p>
`,headings:[{id:"theory-7-2-password-quality-with-pampwquality",label:"7.2 Password quality with pampwquality",depth:3}]},"m01/p7/s3":{markdown:`### 7.3 Account lockout and brute-force protection

pam_faillock can track failed authentication attempts and apply temporary account lockouts.

Example configuration values in /etc/security/faillock.conf on supported systems:

\`\`\`ini
deny = 5
fail_interval = 900
unlock_time = 600
\`\`\`

Interpretation:
- Five failed attempts.
- Counted within a 900-second interval.
- A 600-second temporary lockout.
This only works when the PAM stack is configured to use the relevant module.

Check account failure records where supported:

\`\`\`bash
sudo faillock --user alice
\`\`\`

Reset the failure counter:

\`\`\`bash
sudo faillock --user alice --reset
\`\`\`

Lockout policies must be tested carefully. Aggressive settings can enable denial-of-service attacks against legitimate users.
`,html:`<h3 id="theory-7-3-account-lockout-and-brute-force-protection">7.3 Account lockout and brute-force protection</h3><p>pam_faillock can track failed authentication attempts and apply temporary account lockouts.</p>
<p>Example configuration values in /etc/security/faillock.conf on supported systems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>deny = 5
fail_interval = 900
unlock_time = 600
</code></pre></figure>
<p>Interpretation:</p>
<ul>
<li>Five failed attempts.</li>
<li>Counted within a 900-second interval.</li>
<li>A 600-second temporary lockout.
This only works when the PAM stack is configured to use the relevant module.</li>
</ul>
<p>Check account failure records where supported:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo faillock --user alice
</code></pre></figure>
<p>Reset the failure counter:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo faillock --user alice --reset
</code></pre></figure>
<p>Lockout policies must be tested carefully. Aggressive settings can enable denial-of-service attacks against legitimate users.</p>
`,headings:[{id:"theory-7-3-account-lockout-and-brute-force-protection",label:"7.3 Account lockout and brute-force protection",depth:3}]},"m01/p8/s1":{markdown:`## 8. Sudo access management

### 8.1 What is sudo?

sudo allows authorized users to execute commands with another user's privileges, usually root.

Example:

\`\`\`bash
sudo systemctl restart nginx
\`\`\`

Instead of permanently working as root, a user receives elevated privileges for an authorized command.

This supports:
- Least privilege.
- Individual accountability.
- Reduced reliance on direct root login.
- More granular administrative permissions.
`,html:`<h3 id="theory-8-sudo-access-management">8. Sudo access management</h3><h4 id="theory-8-1-what-is-sudo">8.1 What is sudo?</h4><p>sudo allows authorized users to execute commands with another user&#39;s privileges, usually root.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl restart nginx
</code></pre></figure>
<p>Instead of permanently working as root, a user receives elevated privileges for an authorized command.</p>
<p>This supports:</p>
<ul>
<li>Least privilege.</li>
<li>Individual accountability.</li>
<li>Reduced reliance on direct root login.</li>
<li>More granular administrative permissions.</li>
</ul>
`,headings:[{id:"theory-8-sudo-access-management",label:"8. Sudo access management",depth:2},{id:"theory-8-1-what-is-sudo",label:"8.1 What is sudo?",depth:3}]},"m01/p8/s2":{markdown:`### 8.2 Root vs sudo

| Root login | Sudo |
| --- | --- |
| Full privileged session | Per-command privilege elevation |
| Often shared or difficult to attribute | Can be associated with individual accounts |
| Higher risk of accidental privileged actions | Can limit permitted commands |
| Not normally needed for routine SSH administration | Preferred for most administrative workflows |

sudo does not automatically make every command safe. A user granted unrestricted sudo effectively has root-level administrative capabilities.
`,html:`<h3 id="theory-8-2-root-vs-sudo">8.2 Root vs sudo</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Root login</th>
<th>Sudo</th>
</tr>
</thead>
<tbody><tr>
<td>Full privileged session</td>
<td>Per-command privilege elevation</td>
</tr>
<tr>
<td>Often shared or difficult to attribute</td>
<td>Can be associated with individual accounts</td>
</tr>
<tr>
<td>Higher risk of accidental privileged actions</td>
<td>Can limit permitted commands</td>
</tr>
<tr>
<td>Not normally needed for routine SSH administration</td>
<td>Preferred for most administrative workflows</td>
</tr>
</tbody></table>
</div>
<p>sudo does not automatically make every command safe. A user granted unrestricted sudo effectively has root-level administrative capabilities.</p>
`,headings:[{id:"theory-8-2-root-vs-sudo",label:"8.2 Root vs sudo",depth:3}]},"m01/p8/s3":{markdown:`### 8.3 Give a user sudo access

On Ubuntu/Debian:

\`\`\`bash
sudo usermod -aG sudo alice
\`\`\`

On Amazon Linux/RHEL-family systems:

\`\`\`bash
sudo usermod -aG wheel alice
\`\`\`

These group names are common defaults, but their privileges depend on the system's sudoers configuration.

Verify:

\`\`\`bash
id alice
\`\`\`

After the user starts a new login session, test:

\`\`\`bash
sudo -l
sudo whoami
\`\`\`

Expected result for an unrestricted sudo command:

\`\`\`text
root
\`\`\`
`,html:`<h3 id="theory-8-3-give-a-user-sudo-access">8.3 Give a user sudo access</h3><p>On Ubuntu/Debian:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG sudo alice
</code></pre></figure>
<p>On Amazon Linux/RHEL-family systems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG wheel alice
</code></pre></figure>
<p>These group names are common defaults, but their privileges depend on the system&#39;s sudoers configuration.</p>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id alice
</code></pre></figure>
<p>After the user starts a new login session, test:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo -l
sudo whoami
</code></pre></figure>
<p>Expected result for an unrestricted sudo command:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>root
</code></pre></figure>
`,headings:[{id:"theory-8-3-give-a-user-sudo-access",label:"8.3 Give a user sudo access",depth:3}]},"m01/p8/s4":{markdown:`### 8.4 Understanding /etc/sudoers

The main sudo policy file is:

\`\`\`text
/etc/sudoers
\`\`\`

Additional policy files are commonly stored in:

\`\`\`text
/etc/sudoers.d/
\`\`\`

Always use visudo or an equivalent syntax-checked process.

\`\`\`bash
sudo visudo
\`\`\`

Example rule:

\`\`\`sudoers
alice ALL=(ALL:ALL) ALL
\`\`\`

Interpretation:

| Part | Meaning |
| --- | --- |
| alice | User receiving the rule |
| First ALL | All hosts |
| (ALL:ALL) | May run as any user and group |
| Final ALL | All commands |

For a group:

\`\`\`sudoers
%devops ALL=(ALL:ALL) ALL
\`\`\`

The % prefix identifies a Unix group.
`,html:`<h3 id="theory-8-4-understanding-etc-sudoers">8.4 Understanding /etc/sudoers</h3><p>The main sudo policy file is:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/sudoers
</code></pre></figure>
<p>Additional policy files are commonly stored in:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/sudoers.d/
</code></pre></figure>
<p>Always use visudo or an equivalent syntax-checked process.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo visudo
</code></pre></figure>
<p>Example rule:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sudoers</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice ALL=(ALL:ALL) ALL
</code></pre></figure>
<p>Interpretation:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Part</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>alice</td>
<td>User receiving the rule</td>
</tr>
<tr>
<td>First ALL</td>
<td>All hosts</td>
</tr>
<tr>
<td>(ALL:ALL)</td>
<td>May run as any user and group</td>
</tr>
<tr>
<td>Final ALL</td>
<td>All commands</td>
</tr>
</tbody></table>
</div>
<p>For a group:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sudoers</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>%devops ALL=(ALL:ALL) ALL
</code></pre></figure>
<p>The % prefix identifies a Unix group.</p>
`,headings:[{id:"theory-8-4-understanding-etc-sudoers",label:"8.4 Understanding /etc/sudoers",depth:3}]},"m01/p8/s5":{markdown:`### 8.5 Grant limited sudo privileges

Suppose a deployment user should only be allowed to restart a specific application service.

Create a dedicated sudoers file:

\`\`\`bash
sudo visudo -f /etc/sudoers.d/deploy
\`\`\`

Example:

\`\`\`sudoers
deploy ALL=(root) /usr/bin/systemctl restart myapp.service
\`\`\`

The exact path to systemctl must match the server.

Check:

\`\`\`bash
command -v systemctl
\`\`\`

Validate the configuration:

\`\`\`bash
sudo visudo -c
\`\`\`

Test from the deployment account:

\`\`\`bash
sudo -l
sudo systemctl restart myapp.service
\`\`\`

For unattended automation, a narrowly scoped NOPASSWD rule might be necessary:

\`\`\`sudoers
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart myapp.service
\`\`\`

This allows that specific command without a sudo password prompt.

Security consideration: A narrowly scoped command can still be dangerous if the user can modify the service unit, executable, environment files, or other resources consumed by that privileged service.
`,html:`<h3 id="theory-8-5-grant-limited-sudo-privileges">8.5 Grant limited sudo privileges</h3><p>Suppose a deployment user should only be allowed to restart a specific application service.</p>
<p>Create a dedicated sudoers file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo visudo -f /etc/sudoers.d/deploy
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sudoers</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>deploy ALL=(root) /usr/bin/systemctl restart myapp.service
</code></pre></figure>
<p>The exact path to systemctl must match the server.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v systemctl
</code></pre></figure>
<p>Validate the configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo visudo -c
</code></pre></figure>
<p>Test from the deployment account:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo -l
sudo systemctl restart myapp.service
</code></pre></figure>
<p>For unattended automation, a narrowly scoped NOPASSWD rule might be necessary:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sudoers</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart myapp.service
</code></pre></figure>
<p>This allows that specific command without a sudo password prompt.</p>
<p>Security consideration: A narrowly scoped command can still be dangerous if the user can modify the service unit, executable, environment files, or other resources consumed by that privileged service.</p>
`,headings:[{id:"theory-8-5-grant-limited-sudo-privileges",label:"8.5 Grant limited sudo privileges",depth:3}]},"m01/p8/s6":{markdown:`### 8.6 Why unrestricted sudo is dangerous

Avoid granting automation accounts:

\`\`\`sudoers
deploy ALL=(ALL) NOPASSWD: ALL
\`\`\`

Unless there is a compelling, reviewed operational requirement, this grants broad root-equivalent capabilities without password prompting.

For CI/CD, prefer narrowly scoped privileges, controlled deployment scripts, immutable artifacts, and well-defined service management.
`,html:`<h3 id="theory-8-6-why-unrestricted-sudo-is-dangerous">8.6 Why unrestricted sudo is dangerous</h3><p>Avoid granting automation accounts:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sudoers</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>deploy ALL=(ALL) NOPASSWD: ALL
</code></pre></figure>
<p>Unless there is a compelling, reviewed operational requirement, this grants broad root-equivalent capabilities without password prompting.</p>
<p>For CI/CD, prefer narrowly scoped privileges, controlled deployment scripts, immutable artifacts, and well-defined service management.</p>
`,headings:[{id:"theory-8-6-why-unrestricted-sudo-is-dangerous",label:"8.6 Why unrestricted sudo is dangerous",depth:3}]},"m01/p9/s1":{markdown:`## 9. Linux authentication and SSH access

User management and authentication are related but different.

User management determines which identities exist and what permissions they have.

Authentication determines how a user proves their identity.

Authorization determines what the authenticated identity can do.

### 9.1 Authentication methods

| Method | Description | Typical use |
| --- | --- | --- |
| Password | Shared secret verified through an authentication mechanism | Local login |
| SSH public key | Cryptographic authentication using a key pair | Server administration |
| MFA | Additional authentication factor | Enterprise access |
| LDAP / Active Directory | Centralized identity and authentication infrastructure | Corporate environments |
| Certificates | Certificate-backed authentication | Managed SSH environments |
`,html:`<h3 id="theory-9-linux-authentication-and-ssh-access">9. Linux authentication and SSH access</h3><p>User management and authentication are related but different.</p>
<p>User management determines which identities exist and what permissions they have.</p>
<p>Authentication determines how a user proves their identity.</p>
<p>Authorization determines what the authenticated identity can do.</p>
<h4 id="theory-9-1-authentication-methods">9.1 Authentication methods</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Method</th>
<th>Description</th>
<th>Typical use</th>
</tr>
</thead>
<tbody><tr>
<td>Password</td>
<td>Shared secret verified through an authentication mechanism</td>
<td>Local login</td>
</tr>
<tr>
<td>SSH public key</td>
<td>Cryptographic authentication using a key pair</td>
<td>Server administration</td>
</tr>
<tr>
<td>MFA</td>
<td>Additional authentication factor</td>
<td>Enterprise access</td>
</tr>
<tr>
<td>LDAP / Active Directory</td>
<td>Centralized identity and authentication infrastructure</td>
<td>Corporate environments</td>
</tr>
<tr>
<td>Certificates</td>
<td>Certificate-backed authentication</td>
<td>Managed SSH environments</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-9-linux-authentication-and-ssh-access",label:"9. Linux authentication and SSH access",depth:2},{id:"theory-9-1-authentication-methods",label:"9.1 Authentication methods",depth:3}]},"m01/p9/s2":{markdown:`### 9.2 Configure SSH key authentication

On your local machine:

\`\`\`bash
ssh-keygen -t ed25519 -C "admin-access"
\`\`\`

This creates a private key and a public key, typically:

\`\`\`text
~/.ssh/id_ed25519
~/.ssh/id_ed25519.pub
\`\`\`

The private key must remain secret.

On the server, create a dedicated account:

\`\`\`bash
sudo useradd -m -s /bin/bash deploy
\`\`\`

Prepare its SSH directory:

\`\`\`bash
sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
\`\`\`

Add the authorized public key to:

\`\`\`text
/home/deploy/.ssh/authorized_keys
\`\`\`

For example, using an editor:
sudoedit /home/deploy/.ssh/authorized_keys

Paste the public key as one line, then configure permissions:

\`\`\`bash
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys
\`\`\`

Connect from the client:

\`\`\`bash
ssh -i ~/.ssh/id_ed25519 deploy@SERVER_IP
\`\`\`
`,html:`<h3 id="theory-9-2-configure-ssh-key-authentication">9.2 Configure SSH key authentication</h3><p>On your local machine:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ssh-keygen -t ed25519 -C &quot;admin-access&quot;
</code></pre></figure>
<p>This creates a private key and a public key, typically:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>~/.ssh/id_ed25519
~/.ssh/id_ed25519.pub
</code></pre></figure>
<p>The private key must remain secret.</p>
<p>On the server, create a dedicated account:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd -m -s /bin/bash deploy
</code></pre></figure>
<p>Prepare its SSH directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
</code></pre></figure>
<p>Add the authorized public key to:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/deploy/.ssh/authorized_keys
</code></pre></figure>
<p>For example, using an editor:
sudoedit /home/deploy/.ssh/authorized_keys</p>
<p>Paste the public key as one line, then configure permissions:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys
</code></pre></figure>
<p>Connect from the client:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ssh -i ~/.ssh/id_ed25519 deploy@SERVER_IP
</code></pre></figure>
`,headings:[{id:"theory-9-2-configure-ssh-key-authentication",label:"9.2 Configure SSH key authentication",depth:3}]},"m01/p9/s3":{markdown:`### 9.3 How SSH public-key authentication works

\`\`\`text
Client keeps private key -> signs authentication data -> server checks authorized public key
\`\`\`

1. Client establishes an encrypted SSH transport and verifies the server's host key.
2. Client requests public-key authentication for the target account.
3. Client proves possession of the private key by signing SSH authentication data.
4. Server verifies the signature using the authorized public key.
5. Server applies account and SSH access policies before granting access.

The private key is not transmitted to the server.
`,html:`<h3 id="theory-9-3-how-ssh-public-key-authentication-works">9.3 How SSH public-key authentication works</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Client keeps private key -&gt; signs authentication data -&gt; server checks authorized public key
</code></pre></figure>
<ol>
<li>Client establishes an encrypted SSH transport and verifies the server&#39;s host key.</li>
<li>Client requests public-key authentication for the target account.</li>
<li>Client proves possession of the private key by signing SSH authentication data.</li>
<li>Server verifies the signature using the authorized public key.</li>
<li>Server applies account and SSH access policies before granting access.</li>
</ol>
<p>The private key is not transmitted to the server.</p>
`,headings:[{id:"theory-9-3-how-ssh-public-key-authentication-works",label:"9.3 How SSH public-key authentication works",depth:3}]},"m01/p9/s4":{markdown:`### 9.4 SSH server hardening

On many Linux systems, SSH server configuration is located at:

\`\`\`text
/etc/ssh/sshd_config
\`\`\`

A hardened configuration might include:

\`\`\`sshconfig
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
\`\`\`

However, some systems also use:

\`\`\`text
/etc/ssh/sshd_config.d/
\`\`\`

and other authentication directives that affect the final configuration.

Check the effective settings:

\`\`\`bash
sudo sshd -T | grep -E  'permitrootlogin|pubkeyauthentication|passwordauthentication'
\`\`\`

Validate syntax:

\`\`\`bash
sudo sshd -t
\`\`\`

Critical production rule: Before disabling password authentication or root SSH login, verify that another administrative account can log in using its key and obtain the required privileges. Keep an existing administrative session open until the new access path is tested.
`,html:`<h3 id="theory-9-4-ssh-server-hardening">9.4 SSH server hardening</h3><p>On many Linux systems, SSH server configuration is located at:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/ssh/sshd_config
</code></pre></figure>
<p>A hardened configuration might include:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>sshconfig</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
</code></pre></figure>
<p>However, some systems also use:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/ssh/sshd_config.d/
</code></pre></figure>
<p>and other authentication directives that affect the final configuration.</p>
<p>Check the effective settings:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo sshd -T | grep -E  &#39;permitrootlogin|pubkeyauthentication|passwordauthentication&#39;
</code></pre></figure>
<p>Validate syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo sshd -t
</code></pre></figure>
<p>Critical production rule: Before disabling password authentication or root SSH login, verify that another administrative account can log in using its key and obtain the required privileges. Keep an existing administrative session open until the new access path is tested.</p>
`,headings:[{id:"theory-9-4-ssh-server-hardening",label:"9.4 SSH server hardening",depth:3}]},"m01/p10/s1":{markdown:`## 10. Service account management

Service accounts are identities dedicated to applications, agents, and automation.

Examples include:
- Web application processes.
- Monitoring agents.
- Backup services.
- CI/CD deployment processes.
- Scheduled automation.

### 10.1 Why applications should not run as root

If an application running as root is compromised, the attacker may obtain extensive control of the host.

Instead, create a dedicated account:

\`\`\`bash
sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  myapp
\`\`\`

Create an application directory:

\`\`\`bash
sudo install -d  -o myapp  -g myapp  -m 750  /var/lib/myapp
\`\`\`

Verify:

\`\`\`bash
id myapp
ls -ld /var/lib/myapp
\`\`\`
`,html:`<h3 id="theory-10-service-account-management">10. Service account management</h3><p>Service accounts are identities dedicated to applications, agents, and automation.</p>
<p>Examples include:</p>
<ul>
<li>Web application processes.</li>
<li>Monitoring agents.</li>
<li>Backup services.</li>
<li>CI/CD deployment processes.</li>
<li>Scheduled automation.</li>
</ul>
<h4 id="theory-10-1-why-applications-should-not-run-as-root">10.1 Why applications should not run as root</h4><p>If an application running as root is compromised, the attacker may obtain extensive control of the host.</p>
<p>Instead, create a dedicated account:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  myapp
</code></pre></figure>
<p>Create an application directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d  -o myapp  -g myapp  -m 750  /var/lib/myapp
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id myapp
ls -ld /var/lib/myapp
</code></pre></figure>
`,headings:[{id:"theory-10-service-account-management",label:"10. Service account management",depth:2},{id:"theory-10-1-why-applications-should-not-run-as-root",label:"10.1 Why applications should not run as root",depth:3}]},"m01/p10/s2":{markdown:`### 10.2 Running an application using systemd

Example unit file:

\`\`\`ini
[Unit]
Description=My Application
After=network-online.target
Wants=network-online.target
\`\`\`

\`\`\`ini
[Service]
Type=simple
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 /opt/myapp/app.py
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/myapp
\`\`\`

\`\`\`ini
[Install]
WantedBy=multi-user.target
\`\`\`

This example assumes the application code and Python executable are already installed, and the service account can read the required files.

The application directory /opt/myapp should be controlled by a trusted administrative or deployment mechanism, not freely writable by the runtime account.

The hardening options must be tested against the application's actual requirements.

Verify the process identity:

\`\`\`bash
systemctl status myapp
ps -eo user,pid,cmd | grep '[a]pp.py'
\`\`\`

This separation is a core production security practice: the identity that deploys application code does not necessarily need to be the same identity that runs it.
`,html:`<h3 id="theory-10-2-running-an-application-using-systemd">10.2 Running an application using systemd</h3><p>Example unit file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
Description=My Application
After=network-online.target
Wants=network-online.target
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
Type=simple
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 /opt/myapp/app.py
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/myapp
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Install]
WantedBy=multi-user.target
</code></pre></figure>
<p>This example assumes the application code and Python executable are already installed, and the service account can read the required files.</p>
<p>The application directory /opt/myapp should be controlled by a trusted administrative or deployment mechanism, not freely writable by the runtime account.</p>
<p>The hardening options must be tested against the application&#39;s actual requirements.</p>
<p>Verify the process identity:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
ps -eo user,pid,cmd | grep &#39;[a]pp.py&#39;
</code></pre></figure>
<p>This separation is a core production security practice: the identity that deploys application code does not necessarily need to be the same identity that runs it.</p>
`,headings:[{id:"theory-10-2-running-an-application-using-systemd",label:"10.2 Running an application using systemd",depth:3}]},"m01/p11/s1":{markdown:`## 11. Production troubleshooting

Linux user-management problems frequently appear as authentication failures, permission errors, and unexpected privilege behavior.

### Scenario 1: Permission denied (publickey)

A user cannot SSH into an EC2 instance.

Possible causes include an incorrect SSH username, wrong private key, missing authorized key, incorrect permissions, or SSH server policy.

Diagnose from the client:

\`\`\`bash
ssh -vvv -i ~/.ssh/id_ed25519 deploy@SERVER_IP
\`\`\`

On the server, inspect:

\`\`\`bash
getent passwd deploy
sudo ls -ld /home/deploy /home/deploy/.ssh
sudo ls -l /home/deploy/.ssh/authorized_keys
sudo sshd -t
\`\`\`

Inspect SSH logs:

\`\`\`bash
sudo journalctl -u ssh -u sshd --since "30 minutes ago"
\`\`\`

Service names vary by distribution.

Also verify the instance's network security rules allow SSH from the intended source.
`,html:`<h3 id="theory-11-production-troubleshooting">11. Production troubleshooting</h3><p>Linux user-management problems frequently appear as authentication failures, permission errors, and unexpected privilege behavior.</p>
<h4 id="theory-scenario-1-permission-denied-publickey">Scenario 1: Permission denied (publickey)</h4><p>A user cannot SSH into an EC2 instance.</p>
<p>Possible causes include an incorrect SSH username, wrong private key, missing authorized key, incorrect permissions, or SSH server policy.</p>
<p>Diagnose from the client:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ssh -vvv -i ~/.ssh/id_ed25519 deploy@SERVER_IP
</code></pre></figure>
<p>On the server, inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd deploy
sudo ls -ld /home/deploy /home/deploy/.ssh
sudo ls -l /home/deploy/.ssh/authorized_keys
sudo sshd -t
</code></pre></figure>
<p>Inspect SSH logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u ssh -u sshd --since &quot;30 minutes ago&quot;
</code></pre></figure>
<p>Service names vary by distribution.</p>
<p>Also verify the instance&#39;s network security rules allow SSH from the intended source.</p>
`,headings:[{id:"theory-11-production-troubleshooting",label:"11. Production troubleshooting",depth:2},{id:"theory-scenario-1-permission-denied-publickey",label:"Scenario 1: Permission denied (publickey)",depth:3}]},"m01/p11/s2":{markdown:`### Scenario 2: User cannot execute sudo

Error:

\`\`\`text
alice is not in the sudoers file
\`\`\`

Check:

\`\`\`bash
id alice
sudo -l -U alice
sudo visudo -c
\`\`\`

Determine whether the user has the required sudoers rule or group membership.

On Ubuntu, the typical administrative group is sudo; on Amazon Linux and RHEL, it is commonly wheel.
`,html:`<h3 id="theory-scenario-2-user-cannot-execute-sudo">Scenario 2: User cannot execute sudo</h3><p>Error:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alice is not in the sudoers file
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id alice
sudo -l -U alice
sudo visudo -c
</code></pre></figure>
<p>Determine whether the user has the required sudoers rule or group membership.</p>
<p>On Ubuntu, the typical administrative group is sudo; on Amazon Linux and RHEL, it is commonly wheel.</p>
`,headings:[{id:"theory-scenario-2-user-cannot-execute-sudo",label:"Scenario 2: User cannot execute sudo",depth:3}]},"m01/p11/s3":{markdown:`### Scenario 3: Group membership changed but access still fails

An administrator runs:

\`\`\`bash
sudo usermod -aG developers alice
\`\`\`

But Alice still cannot access the shared directory.

Check:

\`\`\`bash
id alice
ls -ld /srv/projects/webapp
\`\`\`

Then have Alice start a new login session and check:

\`\`\`bash
id
\`\`\`

Why?

Linux processes have credentials established when they start. Changing the account database does not automatically update every running process.
`,html:`<h3 id="theory-scenario-3-group-membership-changed-but-access-still-fails">Scenario 3: Group membership changed but access still fails</h3><p>An administrator runs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG developers alice
</code></pre></figure>
<p>But Alice still cannot access the shared directory.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id alice
ls -ld /srv/projects/webapp
</code></pre></figure>
<p>Then have Alice start a new login session and check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id
</code></pre></figure>
<p>Why?</p>
<p>Linux processes have credentials established when they start. Changing the account database does not automatically update every running process.</p>
`,headings:[{id:"theory-scenario-3-group-membership-changed-but-access-still-fails",label:"Scenario 3: Group membership changed but access still fails",depth:3}]},"m01/p11/s4":{markdown:`### Scenario 4: User exists but cannot log in

Check:

\`\`\`bash
getent passwd alice
sudo passwd -S alice
sudo chage -l alice
\`\`\`

Possible causes include:
- Locked password.
- Expired account.
- Expired password.
- Non-login shell.
- PAM restrictions.
- SSH access restrictions.
- Missing or incorrect authorized keys.
The correct fix depends on the actual cause. Unlocking the password alone may not restore access.
`,html:`<h3 id="theory-scenario-4-user-exists-but-cannot-log-in">Scenario 4: User exists but cannot log in</h3><p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd alice
sudo passwd -S alice
sudo chage -l alice
</code></pre></figure>
<p>Possible causes include:</p>
<ul>
<li>Locked password.</li>
<li>Expired account.</li>
<li>Expired password.</li>
<li>Non-login shell.</li>
<li>PAM restrictions.</li>
<li>SSH access restrictions.</li>
<li>Missing or incorrect authorized keys.
The correct fix depends on the actual cause. Unlocking the password alone may not restore access.</li>
</ul>
`,headings:[{id:"theory-scenario-4-user-exists-but-cannot-log-in",label:"Scenario 4: User exists but cannot log in",depth:3}]},"m01/p11/s5":{markdown:`### Scenario 5: Application cannot write to a directory

Error:

\`\`\`text
PermissionError: [Errno 13] Permission denied
\`\`\`

Inspect:

\`\`\`bash
id myapp
\`\`\`

namei -l /var/lib/myapp/data

\`\`\`bash
ls -ld /var/lib/myapp
getfacl /var/lib/myapp
\`\`\`

Check the effective process identity and permissions on every directory in the path.

Also investigate SELinux, AppArmor, read-only mounts, and systemd sandboxing where applicable.
`,html:`<h3 id="theory-scenario-5-application-cannot-write-to-a-directory">Scenario 5: Application cannot write to a directory</h3><p>Error:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>PermissionError: [Errno 13] Permission denied
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id myapp
</code></pre></figure>
<p>namei -l /var/lib/myapp/data</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /var/lib/myapp
getfacl /var/lib/myapp
</code></pre></figure>
<p>Check the effective process identity and permissions on every directory in the path.</p>
<p>Also investigate SELinux, AppArmor, read-only mounts, and systemd sandboxing where applicable.</p>
`,headings:[{id:"theory-scenario-5-application-cannot-write-to-a-directory",label:"Scenario 5: Application cannot write to a directory",depth:3}]},"m01/p11/s6":{markdown:`### Scenario 6: User deleted but files remain

Linux filesystems generally store numeric UIDs and GIDs, not usernames, as ownership information.

If UID 1500 owned a file and that user is deleted, the file may still show ownership by numeric UID 1500.

Check:

\`\`\`bash
sudo find /srv -xdev -uid 1500 -print
\`\`\`

If a new account later receives UID 1500, it may inherit access to files still owned by that UID.

This is one reason UID reuse must be managed carefully.
`,html:`<h3 id="theory-scenario-6-user-deleted-but-files-remain">Scenario 6: User deleted but files remain</h3><p>Linux filesystems generally store numeric UIDs and GIDs, not usernames, as ownership information.</p>
<p>If UID 1500 owned a file and that user is deleted, the file may still show ownership by numeric UID 1500.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo find /srv -xdev -uid 1500 -print
</code></pre></figure>
<p>If a new account later receives UID 1500, it may inherit access to files still owned by that UID.</p>
<p>This is one reason UID reuse must be managed carefully.</p>
`,headings:[{id:"theory-scenario-6-user-deleted-but-files-remain",label:"Scenario 6: User deleted but files remain",depth:3}]},"m01/p12/s1":{markdown:`## 12. Hands-on labs

These exercises are intended for an isolated Ubuntu or Amazon Linux virtual machine, not an important production server.

Complete the labs in order. Use a test VM with snapshot or recovery access.
Use the lab tasks below as your practical checklist.

### Lab 1 — Create and inspect users

- [ ] Create alice and bob with home directories and Bash shells
- [ ] Set their passwords
- [ ] Verify UIDs, GIDs and login shells
- [ ] Inspect their entries using getent
`,html:`<h3 id="theory-12-hands-on-labs">12. Hands-on labs</h3><p>These exercises are intended for an isolated Ubuntu or Amazon Linux virtual machine, not an important production server.</p>
<p>Complete the labs in order. Use a test VM with snapshot or recovery access.
Use the lab tasks below as your practical checklist.</p>
<h4 id="theory-lab-1-create-and-inspect-users">Lab 1 — Create and inspect users</h4><ul>
<li><input disabled="" type="checkbox"> Create alice and bob with home directories and Bash shells</li>
<li><input disabled="" type="checkbox"> Set their passwords</li>
<li><input disabled="" type="checkbox"> Verify UIDs, GIDs and login shells</li>
<li><input disabled="" type="checkbox"> Inspect their entries using getent</li>
</ul>
`,headings:[{id:"theory-12-hands-on-labs",label:"12. Hands-on labs",depth:2},{id:"theory-lab-1-create-and-inspect-users",label:"Lab 1 — Create and inspect users",depth:3}]},"m01/p12/s2":{markdown:`### Lab 2 — Group-based collaboration

- [ ] Create a developers group
- [ ] Add alice and bob as supplementary members
- [ ] Create /srv/projects/webapp
- [ ] Configure group ownership and setgid
- [ ] Verify access using fresh login sessions
`,html:`<h3 id="theory-lab-2-group-based-collaboration">Lab 2 — Group-based collaboration</h3><ul>
<li><input disabled="" type="checkbox"> Create a developers group</li>
<li><input disabled="" type="checkbox"> Add alice and bob as supplementary members</li>
<li><input disabled="" type="checkbox"> Create /srv/projects/webapp</li>
<li><input disabled="" type="checkbox"> Configure group ownership and setgid</li>
<li><input disabled="" type="checkbox"> Verify access using fresh login sessions</li>
</ul>
`,headings:[{id:"theory-lab-2-group-based-collaboration",label:"Lab 2 — Group-based collaboration",depth:3}]},"m01/p12/s3":{markdown:`### Lab 3 — Password and account policies

- [ ] Configure password aging for alice
- [ ] Inspect password status with passwd -S
- [ ] Force a password change at next login
- [ ] Temporarily lock the test account and verify its status
`,html:`<h3 id="theory-lab-3-password-and-account-policies">Lab 3 — Password and account policies</h3><ul>
<li><input disabled="" type="checkbox"> Configure password aging for alice</li>
<li><input disabled="" type="checkbox"> Inspect password status with passwd -S</li>
<li><input disabled="" type="checkbox"> Force a password change at next login</li>
<li><input disabled="" type="checkbox"> Temporarily lock the test account and verify its status</li>
</ul>
`,headings:[{id:"theory-lab-3-password-and-account-policies",label:"Lab 3 — Password and account policies",depth:3}]},"m01/p12/s4":{markdown:`### Lab 4 — Restricted sudo access

- [ ] Create a deploy account
- [ ] Create a harmless root-owned test service
- [ ] Allow deploy to restart only that service
- [ ] Validate sudoers and test permitted and denied commands
`,html:`<h3 id="theory-lab-4-restricted-sudo-access">Lab 4 — Restricted sudo access</h3><ul>
<li><input disabled="" type="checkbox"> Create a deploy account</li>
<li><input disabled="" type="checkbox"> Create a harmless root-owned test service</li>
<li><input disabled="" type="checkbox"> Allow deploy to restart only that service</li>
<li><input disabled="" type="checkbox"> Validate sudoers and test permitted and denied commands</li>
</ul>
`,headings:[{id:"theory-lab-4-restricted-sudo-access",label:"Lab 4 — Restricted sudo access",depth:3}]},"m01/p12/s5":{markdown:`### Lab 5 — SSH authentication

- [ ] Generate an Ed25519 SSH key pair
- [ ] Install the public key for deploy
- [ ] Verify key-based login
- [ ] Inspect SSH authentication logs
- [ ] Test a deliberately incorrect username and diagnose the failure
`,html:`<h3 id="theory-lab-5-ssh-authentication">Lab 5 — SSH authentication</h3><ul>
<li><input disabled="" type="checkbox"> Generate an Ed25519 SSH key pair</li>
<li><input disabled="" type="checkbox"> Install the public key for deploy</li>
<li><input disabled="" type="checkbox"> Verify key-based login</li>
<li><input disabled="" type="checkbox"> Inspect SSH authentication logs</li>
<li><input disabled="" type="checkbox"> Test a deliberately incorrect username and diagnose the failure</li>
</ul>
`,headings:[{id:"theory-lab-5-ssh-authentication",label:"Lab 5 — SSH authentication",depth:3}]},"m01/p12/s6":{markdown:`### Lab 6 — Service account isolation

- [ ] Create a non-login myapp account
- [ ] Create an application data directory
- [ ] Run a simple service under myapp
- [ ] Verify its effective UID and GID
- [ ] Confirm that the account cannot modify root-owned configuration
`,html:`<h3 id="theory-lab-6-service-account-isolation">Lab 6 — Service account isolation</h3><ul>
<li><input disabled="" type="checkbox"> Create a non-login myapp account</li>
<li><input disabled="" type="checkbox"> Create an application data directory</li>
<li><input disabled="" type="checkbox"> Run a simple service under myapp</li>
<li><input disabled="" type="checkbox"> Verify its effective UID and GID</li>
<li><input disabled="" type="checkbox"> Confirm that the account cannot modify root-owned configuration</li>
</ul>
`,headings:[{id:"theory-lab-6-service-account-isolation",label:"Lab 6 — Service account isolation",depth:3}]},"m01/p12/s7":{markdown:`### Lab 7 — Incident simulation

- [ ] Create a group-permission failure
- [ ] Diagnose it with id, namei and getfacl
- [ ] Repair the minimum required permission
- [ ] Document the root cause and preventive control

 
`,html:`<h3 id="theory-lab-7-incident-simulation">Lab 7 — Incident simulation</h3><ul>
<li><input disabled="" type="checkbox"> Create a group-permission failure</li>
<li><input disabled="" type="checkbox"> Diagnose it with id, namei and getfacl</li>
<li><input disabled="" type="checkbox"> Repair the minimum required permission</li>
<li><input disabled="" type="checkbox"> Document the root cause and preventive control</li>
</ul>
`,headings:[{id:"theory-lab-7-incident-simulation",label:"Lab 7 — Incident simulation",depth:3}]},"m01/p13/s1":{markdown:`## 13. Automating user management with Ansible

In companies managing dozens or hundreds of Linux servers, manually running useradd and usermod on every machine is not scalable.

Ansible allows administrators to describe the desired account state.

Example playbook:

\`\`\`yaml
---
- name: Manage Linux developer accounts
  hosts: linux_servers
  become: true

  tasks:
    - name: Ensure developers group exists
      ansible.builtin.group:
        name: developers
        state: present

    - name: Ensure alice exists
      ansible.builtin.user:
        name: alice
        shell: /bin/bash
        create_home: true
        groups: developers
        append: true
        state: present

\`\`\`

The append: true setting preserves other supplementary group memberships.

Unlike repeatedly running ad hoc shell commands, Ansible modules are designed to converge the machine toward a specified state.

For a real production environment, account definitions should also include an approved authentication mechanism, account lifecycle rules, and centralized identity management where appropriate.
`,html:`<h3 id="theory-13-automating-user-management-with-ansible">13. Automating user management with Ansible</h3><p>In companies managing dozens or hundreds of Linux servers, manually running useradd and usermod on every machine is not scalable.</p>
<p>Ansible allows administrators to describe the desired account state.</p>
<p>Example playbook:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>---
- name: Manage Linux developer accounts
  hosts: linux_servers
  become: true

  tasks:
    - name: Ensure developers group exists
      ansible.builtin.group:
        name: developers
        state: present

    - name: Ensure alice exists
      ansible.builtin.user:
        name: alice
        shell: /bin/bash
        create_home: true
        groups: developers
        append: true
        state: present
</code></pre></figure>
<p>The append: true setting preserves other supplementary group memberships.</p>
<p>Unlike repeatedly running ad hoc shell commands, Ansible modules are designed to converge the machine toward a specified state.</p>
<p>For a real production environment, account definitions should also include an approved authentication mechanism, account lifecycle rules, and centralized identity management where appropriate.</p>
`,headings:[{id:"theory-13-automating-user-management-with-ansible",label:"13. Automating user management with Ansible",depth:2}]},"m01/p14/s1":{markdown:`## 14. Linux user management interview questions

Select a question to reveal its answer.
- What is the difference between UID and GID?

- What is the difference between primary and supplementary groups?

- What happens when you use usermod -G without -a?

- What is the difference between /etc/passwd and /etc/shadow?

- Does passwd -l completely disable SSH access?

- Why use visudo instead of editing sudoers directly?

- Why should applications run as non-root users?

- What happens when a user is deleted?

- How would you investigate a user who cannot run sudo?

- Why might group access fail immediately after usermod -aG?

- What is PAM?

- How do you securely manage deployment accounts?
`,html:`<h3 id="theory-14-linux-user-management-interview-questions">14. Linux user management interview questions</h3><p>Select a question to reveal its answer.</p>
<ul>
<li><p>What is the difference between UID and GID?</p>
</li>
<li><p>What is the difference between primary and supplementary groups?</p>
</li>
<li><p>What happens when you use usermod -G without -a?</p>
</li>
<li><p>What is the difference between /etc/passwd and /etc/shadow?</p>
</li>
<li><p>Does passwd -l completely disable SSH access?</p>
</li>
<li><p>Why use visudo instead of editing sudoers directly?</p>
</li>
<li><p>Why should applications run as non-root users?</p>
</li>
<li><p>What happens when a user is deleted?</p>
</li>
<li><p>How would you investigate a user who cannot run sudo?</p>
</li>
<li><p>Why might group access fail immediately after usermod -aG?</p>
</li>
<li><p>What is PAM?</p>
</li>
<li><p>How do you securely manage deployment accounts?</p>
</li>
</ul>
`,headings:[{id:"theory-14-linux-user-management-interview-questions",label:"14. Linux user management interview questions",depth:2}]},"m01/p15/s1":{markdown:`## 15. Linux user and group management command reference

| Command | Purpose |
| --- | --- |
| whoami | Current username |
| id | Current UID and group credentials |
| groups | Display group memberships |
| getent passwd | Query user identity database |
| getent group | Query group database |
| useradd | Create local user |
| adduser | Higher-level user creation on some distributions |
| usermod | Modify user account |
| userdel | Delete local user |
| passwd | Manage passwords |
| chage | Manage password aging |
| groupadd | Create group |
| groupmod | Modify group |
| groupdel | Delete group |
| gpasswd | Administer group membership |
| newgrp | Start shell with another group identity |
| su | Switch user identity |
| sudo | Execute authorized privileged commands |
| visudo | Safely edit and validate sudoers |
| vipw | Safely edit account database |
| vigr | Safely edit group database |
| pwck | Check account file integrity |
| grpck | Check group file integrity |
| faillock | Inspect/reset authentication failure records |
| last | Display login history where recorded |
| lastlog | Display last-login records where supported |
| loginctl | Inspect/manage systemd login sessions |
| getfacl | Inspect filesystem ACLs |
| setfacl | Modify filesystem ACLs |
`,html:`<h3 id="theory-15-linux-user-and-group-management-command-reference">15. Linux user and group management command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>whoami</td>
<td>Current username</td>
</tr>
<tr>
<td>id</td>
<td>Current UID and group credentials</td>
</tr>
<tr>
<td>groups</td>
<td>Display group memberships</td>
</tr>
<tr>
<td>getent passwd</td>
<td>Query user identity database</td>
</tr>
<tr>
<td>getent group</td>
<td>Query group database</td>
</tr>
<tr>
<td>useradd</td>
<td>Create local user</td>
</tr>
<tr>
<td>adduser</td>
<td>Higher-level user creation on some distributions</td>
</tr>
<tr>
<td>usermod</td>
<td>Modify user account</td>
</tr>
<tr>
<td>userdel</td>
<td>Delete local user</td>
</tr>
<tr>
<td>passwd</td>
<td>Manage passwords</td>
</tr>
<tr>
<td>chage</td>
<td>Manage password aging</td>
</tr>
<tr>
<td>groupadd</td>
<td>Create group</td>
</tr>
<tr>
<td>groupmod</td>
<td>Modify group</td>
</tr>
<tr>
<td>groupdel</td>
<td>Delete group</td>
</tr>
<tr>
<td>gpasswd</td>
<td>Administer group membership</td>
</tr>
<tr>
<td>newgrp</td>
<td>Start shell with another group identity</td>
</tr>
<tr>
<td>su</td>
<td>Switch user identity</td>
</tr>
<tr>
<td>sudo</td>
<td>Execute authorized privileged commands</td>
</tr>
<tr>
<td>visudo</td>
<td>Safely edit and validate sudoers</td>
</tr>
<tr>
<td>vipw</td>
<td>Safely edit account database</td>
</tr>
<tr>
<td>vigr</td>
<td>Safely edit group database</td>
</tr>
<tr>
<td>pwck</td>
<td>Check account file integrity</td>
</tr>
<tr>
<td>grpck</td>
<td>Check group file integrity</td>
</tr>
<tr>
<td>faillock</td>
<td>Inspect/reset authentication failure records</td>
</tr>
<tr>
<td>last</td>
<td>Display login history where recorded</td>
</tr>
<tr>
<td>lastlog</td>
<td>Display last-login records where supported</td>
</tr>
<tr>
<td>loginctl</td>
<td>Inspect/manage systemd login sessions</td>
</tr>
<tr>
<td>getfacl</td>
<td>Inspect filesystem ACLs</td>
</tr>
<tr>
<td>setfacl</td>
<td>Modify filesystem ACLs</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-15-linux-user-and-group-management-command-reference",label:"15. Linux user and group management command reference",depth:2}]},"m01/p16/s1":{markdown:`## 16. Production readiness checklist

Before considering yourself proficient in Linux User & Group Management, verify that you can:
- Create, modify, disable, and remove users safely.
- Explain UID, GID, primary groups, and supplementary groups.
- Understand /etc/passwd, /etc/shadow, /etc/group, and /etc/gshadow.
- Implement password policies using the appropriate PAM configuration.
- Configure and audit sudo permissions.
- Set up secure SSH public-key authentication.
- Manage dedicated service identities.
- Troubleshoot login and permission failures.
- Automate account management with Ansible.
- Handle user offboarding without leaving orphaned access or unmanaged resources.
Final practical challenge: Build a Linux server with three identities — an administrator, a developer, and a deployment service account. Give each only the permissions necessary for its role, then demonstrate that prohibited operations are denied and authorized operations succeed.

Completing that exercise, documenting your verification, and explaining the underlying Linux permission model will give you a much stronger foundation than memorizing commands alone.

The natural next module is Linux File & Directory Management, followed by File Permissions, Ownership, ACLs, and Special Permission Bits.
`,html:`<h3 id="theory-16-production-readiness-checklist">16. Production readiness checklist</h3><p>Before considering yourself proficient in Linux User &amp; Group Management, verify that you can:</p>
<ul>
<li>Create, modify, disable, and remove users safely.</li>
<li>Explain UID, GID, primary groups, and supplementary groups.</li>
<li>Understand /etc/passwd, /etc/shadow, /etc/group, and /etc/gshadow.</li>
<li>Implement password policies using the appropriate PAM configuration.</li>
<li>Configure and audit sudo permissions.</li>
<li>Set up secure SSH public-key authentication.</li>
<li>Manage dedicated service identities.</li>
<li>Troubleshoot login and permission failures.</li>
<li>Automate account management with Ansible.</li>
<li>Handle user offboarding without leaving orphaned access or unmanaged resources.
Final practical challenge: Build a Linux server with three identities — an administrator, a developer, and a deployment service account. Give each only the permissions necessary for its role, then demonstrate that prohibited operations are denied and authorized operations succeed.</li>
</ul>
<p>Completing that exercise, documenting your verification, and explaining the underlying Linux permission model will give you a much stronger foundation than memorizing commands alone.</p>
<p>The natural next module is Linux File &amp; Directory Management, followed by File Permissions, Ownership, ACLs, and Special Permission Bits.</p>
`,headings:[{id:"theory-16-production-readiness-checklist",label:"16. Production readiness checklist",depth:2}]}},n=[{id:"l_1_guide",routes:["m01/overview/s1","m01/p1/s1","m01/p1/s2","m01/p1/s3","m01/p1/s4","m01/p1/s5","m01/p2/s1","m01/p2/s2","m01/p2/s3","m01/p2/s4","m01/p2/s5","m01/p3/s1","m01/p3/s2","m01/p3/s3","m01/p4/s1","m01/p4/s2","m01/p4/s3","m01/p4/s4","m01/p4/s5","m01/p4/s6","m01/p5/s1","m01/p5/s2","m01/p5/s3","m01/p5/s4","m01/p5/s5","m01/p6/s1","m01/p6/s2","m01/p6/s3","m01/p6/s4","m01/p7/s1","m01/p7/s2","m01/p7/s3","m01/p8/s1","m01/p8/s2","m01/p8/s3","m01/p8/s4","m01/p8/s5","m01/p8/s6","m01/p9/s1","m01/p9/s2","m01/p9/s3","m01/p9/s4","m01/p10/s1","m01/p10/s2","m01/p11/s1","m01/p11/s2","m01/p11/s3","m01/p11/s4","m01/p11/s5","m01/p11/s6","m01/p12/s1","m01/p12/s2","m01/p12/s3","m01/p12/s4","m01/p12/s5","m01/p12/s6","m01/p12/s7","m01/p13/s1","m01/p14/s1","m01/p15/s1","m01/p16/s1"],characters:37941}],t={pages:e,sources:n};export{t as default,e as pages,n as sources};

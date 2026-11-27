// Module 3 content supplied by the user; page placeholders cleaned for reading.
export const module3ProvidedReference = `# Linux Administration Masterclass — Module 3: File Permission Management

Beginner → Intermediate → Advanced → Production DevOps

Linux File Permission Management controls **who can read, modify, execute, or access files and directories**. It is one of the most important security foundations for DevOps, Cloud Engineering, Linux Administration, and SRE.

In real production environments, incorrect permissions can cause application failures, SSH authentication errors, CI/CD deployment failures, data leaks, and privilege escalation vulnerabilities.

This module covers the five topics you requested — \`chmod\`, \`chown\`, \`chgrp\`, \`umask\`, and ACLs — along with special permissions, internal Linux access checks, troubleshooting, production use cases, labs, and interview preparation.

## Complete syllabus

1. Linux permission fundamentals
2. Read, write, and execute permissions
3. File permissions vs directory permissions
4. Numeric and symbolic permission notation
5. chmod — changing permissions
6. chown — changing ownership
7. chgrp — changing group ownership
8. umask — default permission restrictions
9. ACLs — advanced access control
10. Special permissions: SUID, SGID, sticky bit
11. How Linux evaluates permissions internally
12. Security best practices for production
13. DevOps and cloud use cases
14. Troubleshooting permission errors
15. Hands-on labs and interview questions

## 1. Linux file permission fundamentals

Linux is a multi-user operating system. Multiple users, applications, and services may operate on the same machine.

The operating system must prevent unauthorized access to files and directories.

Traditional Linux discretionary access control uses three permission classes:

- **User (u):** The owner of the file.
- **Group (g):** The group associated with the file.
- **Others (o):** Everyone who does not match the owner or applicable group class.

### 1.1 Understanding \`ls -l\`

Run:

\`\`\`bash
ls -l
\`\`\`

Example:

\`\`\`text
-rwxr-xr-- 1 alice developers 2048 Nov 13 10:30 deploy.sh
\`\`\`

| File type | Owner | Group | Others |
| --- | --- | --- | --- |
| \`-\` (regular file) | \`rwx\` | \`r-x\` | \`r--\` |

\`-rwxr-xr--\` means a regular file whose owner can read, write, and execute; group members can read and execute; others can only read.

The remaining output fields represent the link count, owner, group, file size, modification time, and filename.

### 1.2 Permission values

| Permission    | Symbol | Numeric value |
| ------------- | ------ | ------------- |
| Read          | \`r\`    | 4             |
| Write         | \`w\`    | 2             |
| Execute       | \`x\`    | 1             |
| No permission | \`-\`    | 0             |

Permissions are added together.

| Numeric | Symbolic | Meaning                |
| ------- | -------- | ---------------------- |
| 0       | \`---\`    | No permissions         |
| 1       | \`--x\`    | Execute only           |
| 2       | \`-w-\`    | Write only             |
| 3       | \`-wx\`    | Write + execute        |
| 4       | \`r--\`    | Read only              |
| 5       | \`r-x\`    | Read + execute         |
| 6       | \`rw-\`    | Read + write           |
| 7       | \`rwx\`    | Read + write + execute |

### Permission example: 750

| Class | Read | Write | Execute | Value |
| --- | --- | --- | --- | --- |
| Owner | Yes | Yes | Yes | 7 |
| Group | Yes | No | Yes | 5 |
| Others | No | No | No | 0 |

\`\`\`text
750 = rwxr-x---
chmod 750 file.txt
\`\`\`

This example shows the ordinary permission bits, without SUID, SGID, sticky bits, or ACL effects.

## 2. File permissions vs directory permissions

This distinction is extremely important in Linux.

The same permission bits have different meanings depending on whether the object is a file or directory.

| Permission | Regular file                                 | Directory                                                                    |
| ---------- | -------------------------------------------- | ---------------------------------------------------------------------------- |
| \`r\`        | Read file contents                           | List directory entry names                                                   |
| \`w\`        | Modify file contents                         | Create, remove, or rename directory entries when combined with search access |
| \`x\`        | Execute as a program/script where applicable | Traverse/search the directory                                                |

### Example: directory access

Suppose:

\`\`\`text
drwxr-x--- root developers /srv/projects
\`\`\`

Interpretation:

- Root can list, traverse, and modify the directory.
- Members of \`developers\` can list and traverse it.
- Others have no directory access.

**Important:** Deleting a file generally depends on permissions on its parent directory, not the file's write bit.

For example, a user may be able to delete a read-only file from a writable directory.

Exceptions include sticky-directory restrictions, immutable attributes, filesystem policies, and other access controls.

### Why directory execute permission matters

Consider:

\`\`\`text
/home/alice/projects/app.py
\`\`\`

To access \`app.py\`, a process normally needs search (\`x\`) permission on each parent directory in the path.

Diagnose with:

\`\`\`bash
namei -l /home/alice/projects/app.py
\`\`\`

This is often more useful than checking only the final file.

## 3. \`chmod\` — change file permissions

\`chmod\` stands for *change mode*.

It modifies permission bits on files and directories.

### 3.1 Numeric mode

Syntax:

\`\`\`text
chmod MODE FILE
\`\`\`

Examples:

\`\`\`bash
chmod 644 config.yaml
chmod 600 private.key
chmod 755 deploy.sh
chmod 700 private-directory
\`\`\`

Common permission patterns:

| Mode  | Typical use                                  |
| ----- | -------------------------------------------- |
| \`600\` | Private configuration or key file            |
| \`640\` | File readable by owner and group             |
| \`644\` | Non-sensitive, readable configuration        |
| \`700\` | Private directory                            |
| \`750\` | Restricted team directory                    |
| \`755\` | Publicly traversable directory or executable |
| \`770\` | Group-shared private directory               |

These are examples, not universal requirements.

### 3.2 Symbolic mode

Symbolic mode uses:

- \`u\` — user/owner
- \`g\` — group
- \`o\` — others
- \`a\` — all classes
- \`+\` — add permissions
- \`-\` — remove permissions
- \`=\` — set permissions exactly

Examples:

\`\`\`bash
chmod u+x deploy.sh
chmod g+w shared.txt
chmod o-r secret.txt
chmod a+r public.txt
chmod u=rw,g=r,o= config.txt
\`\`\`

Example:

\`\`\`bash
chmod 644 app.py
chmod u+x app.py
\`\`\`

Result:

\`\`\`text
-rwxr--r--
\`\`\`

### 3.3 Recursive chmod

\`\`\`bash
chmod -R 750 /srv/myapp
\`\`\`

This changes permissions recursively on files and directories.

However, applying the same mode to everything is usually inappropriate.

A file normally does not need execute permission simply because its parent directory needs it.

Better pattern:

\`\`\`bash
find /srv/myapp -type d -exec chmod 750 {} +
find /srv/myapp -type f -exec chmod 640 {} +
\`\`\`

Then grant execute permission only to specific scripts or binaries that require it.

Be careful with symlinks, mount points, concurrent changes, and untrusted directory trees when applying recursive operations.

### 3.4 \`chmod\` and scripts

For a shell script:

\`\`\`bash
cat > hello.sh <<'EOF'
#!/usr/bin/env bash
echo "Hello DevOps"
EOF

chmod 750 hello.sh
./hello.sh
\`\`\`

A script without execute permission may still be readable by an interpreter:

\`\`\`bash
bash hello.sh
\`\`\`

Therefore, removing the execute bit does not prevent someone who can read a script from supplying it to an interpreter.

## 4. \`chown\` — change file ownership

\`chown\` stands for *change owner*.

### 4.1 Basic syntax

\`\`\`text
sudo chown USER FILE
\`\`\`

Example:

\`\`\`bash
sudo chown alice report.txt
\`\`\`

Change owner and group together:

\`\`\`bash
sudo chown alice:developers report.txt
\`\`\`

Change only the group using \`chown\`:

\`\`\`bash
sudo chown :developers report.txt
\`\`\`

### 4.2 Recursive ownership

\`\`\`bash
sudo chown -R deploy:deploy /srv/myapp
\`\`\`

This is useful for controlled directories, but dangerous when used indiscriminately.

Do not recursively change ownership of \`/etc\`, \`/usr\`, \`/var\`, or an entire application tree without understanding which files must remain owned by root or a separate service account.

### 4.3 Real-world deployment example

A common production model separates the deployment identity from the runtime identity.

\`\`\`text
/srv/myapp/releases     deploy-controlled release artifacts
/etc/myapp              root-controlled configuration
/var/lib/myapp          appsvc-controlled persistent data
\`\`\`

Example:

\`\`\`bash
sudo install -d -o deploy -g deploy -m 750 /srv/myapp/releases
sudo install -d -o root -g appsvc -m 750 /etc/myapp
sudo install -d -o appsvc -g appsvc -m 750 /var/lib/myapp
\`\`\`

This assumes the accounts and groups exist.

The application runtime identity should generally not be able to modify its own executable code or privileged configuration.

## 5. \`chgrp\` — change group ownership

\`chgrp\` changes the group associated with a file or directory.

Syntax:

\`\`\`text
sudo chgrp GROUP FILE
\`\`\`

Example:

\`\`\`bash
sudo chgrp developers project.txt
\`\`\`

Recursive example:

\`\`\`bash
sudo chgrp -R developers /srv/team-project
\`\`\`

Verify:

\`\`\`bash
ls -l project.txt
stat project.txt
\`\`\`

### \`chown\` vs \`chgrp\`

| Command                       | Changes         |
| ----------------------------- | --------------- |
| \`chown alice file\`            | Owner           |
| \`chown alice:developers file\` | Owner and group |
| \`chown :developers file\`      | Group           |
| \`chgrp developers file\`       | Group           |

Non-root users may be permitted to change a file's group to one of their own groups, subject to filesystem and system restrictions.

Changing the owner generally requires elevated privileges.

## 6. \`umask\` — default permission restrictions

\`umask\` controls which permission bits are removed when a process creates new filesystem objects.

It does not grant permissions. It restricts the mode requested during creation.

### 6.1 Inspect umask

\`\`\`bash
umask
\`\`\`

Example:

\`\`\`text
0022
\`\`\`

Show symbolic representation:

\`\`\`bash
umask -S
\`\`\`

### 6.2 How umask works

For ordinary file creation, programs commonly request mode \`0666\`.

For directories, programs commonly request mode \`0777\`.

The kernel applies:

\`\`\`text
Final mode = requested mode & ~umask
\`\`\`

This is a bitwise operation, not ordinary arithmetic subtraction.

Typical results:

| Umask | New file | New directory |
| ----- | -------- | ------------- |
| \`000\` | \`666\`    | \`777\`         |
| \`002\` | \`664\`    | \`775\`         |
| \`022\` | \`644\`    | \`755\`         |
| \`027\` | \`640\`    | \`750\`         |
| \`077\` | \`600\`    | \`700\`         |

These results assume standard requested modes, no default ACL changing the outcome, and no additional application-specific restrictions.

### 6.3 Hands-on umask test

\`\`\`bash
mkdir -p ~/permission-lab
cd ~/permission-lab

umask 077
touch private.txt
mkdir private-dir

stat -c '%a %n' private.txt private-dir
\`\`\`

Expected:

\`\`\`text
600 private.txt
700 private-dir
\`\`\`

### 6.4 Where is umask configured?

Depending on the distribution and login method, umask may be set through:

- \`/etc/login.defs\`
- PAM session modules
- \`/etc/profile\`
- Shell startup files
- systemd service configuration
- Application code

For a systemd service, \`UMask=\` can specify the service's creation mask.

Example:

\`\`\`ini
[Service]
User=myapp
UMask=0027
\`\`\`

A production service should explicitly control the permissions of sensitive files rather than relying only on a global umask.

## 7. ACLs — Access Control Lists

Traditional Unix permissions have three main classes: owner, group, and others.

Sometimes that model is too restrictive.

For example, suppose a file is owned by \`alice\`, belongs to \`developers\`, but a monitoring user needs read-only access.

You do not necessarily want to change the file's owner or primary group.

POSIX ACLs provide additional per-user and per-group entries on supporting filesystems.

### 7.1 Inspect ACLs

\`\`\`bash
getfacl report.txt
\`\`\`

Example:

\`\`\`text
# file: report.txt
# owner: alice
# group: developers
user::rw-
group::r--
other::---
\`\`\`

### 7.2 Grant access to a specific user

\`\`\`bash
setfacl -m u:bob:r-- report.txt
\`\`\`

Verify:

\`\`\`bash
getfacl report.txt
\`\`\`

Possible result:

\`\`\`text
user::rw-
user:bob:r--
group::r--
mask::r--
other::---
\`\`\`

The ACL mask limits effective permissions for named users, named groups, and the owning group class. It does not limit the file owner's entry or the others entry.

### 7.3 Grant group access

\`\`\`bash
setfacl -m g:auditors:r-- report.txt
\`\`\`

Grant read and write:

\`\`\`bash
setfacl -m u:bob:rw- report.txt
\`\`\`

Remove a named user's ACL entry:

\`\`\`bash
setfacl -x u:bob report.txt
\`\`\`

Remove extended ACL entries:

\`\`\`bash
setfacl -b report.txt
\`\`\`

### 7.4 Default ACLs for directories

Default ACLs specify ACL entries that newly created children inherit, subject to creation-mode rules.

Example:

\`\`\`bash
sudo mkdir -p /srv/shared
sudo chgrp developers /srv/shared
sudo chmod 2770 /srv/shared

sudo setfacl -m g:developers:rwx /srv/shared
sudo setfacl -d -m g:developers:rwx /srv/shared
\`\`\`

Verify:

\`\`\`bash
getfacl /srv/shared
\`\`\`

A default ACL is not retroactive: existing files and directories are not automatically changed.

### 7.5 ACL mask troubleshooting

Suppose:

\`\`\`text
user:bob:rwx
mask::r--
\`\`\`

Bob's effective permissions are restricted to read-only by the ACL mask.

This explains why an ACL entry may appear to grant access but the user still receives \`Permission denied\`.

Check:

\`\`\`bash
getfacl file.txt
\`\`\`

Also remember that ACL access to the final file does not eliminate the need for search permission on its parent directories.

### 7.6 Standard permissions vs ACLs

| Feature               | Standard Unix permissions  | POSIX ACL                   |
| --------------------- | -------------------------- | --------------------------- |
| Owner access          | Yes                        | Yes                         |
| Owning group access   | Yes                        | Yes                         |
| Others access         | Yes                        | Yes                         |
| Specific named user   | No                         | Yes                         |
| Multiple named groups | No                         | Yes                         |
| Inheritance defaults  | Limited through umask/SGID | Default ACLs on directories |
| Complexity            | Low                        | Higher                      |

Use ordinary permissions when they are sufficient. Use ACLs when additional access rules are genuinely needed.

## 8. Special permissions: SUID, SGID, and sticky bit

Linux also supports special permission bits.

| Special bit | Numeric value | Primary purpose                                                                             |
| ----------- | ------------- | ------------------------------------------------------------------------------------------- |
| SUID        | 4000          | Execute eligible programs with file owner's effective UID                                   |
| SGID        | 2000          | Execute eligible programs with file group's effective GID; group inheritance on directories |
| Sticky bit  | 1000          | Restrict deletion/renaming within shared directories                                        |

### 8.1 SUID

Inspect:

\`\`\`bash
ls -l /usr/bin/passwd
\`\`\`

On systems using a setuid \`passwd\` executable, the owner execute field may show \`s\`.

Example:

\`\`\`text
-rwsr-xr-x root root ... /usr/bin/passwd
\`\`\`

SUID is primarily meaningful for executable binaries. Linux generally ignores setuid bits on interpreted scripts for security reasons.

Do not experiment with setuid-root executables on production servers.

### 8.2 SGID

Create a shared directory:

\`\`\`bash
sudo mkdir -p /srv/devteam
sudo chgrp developers /srv/devteam
sudo chmod 2770 /srv/devteam
\`\`\`

The leading \`2\` enables SGID.

New children normally inherit the directory's group, which is useful for collaboration.

### 8.3 Sticky bit

The classic example is \`/tmp\`.

\`\`\`bash
ls -ld /tmp
\`\`\`

Typical result:

\`\`\`text
drwxrwxrwt ... /tmp
\`\`\`

The \`t\` represents the sticky bit combined with execute permission.

In a sticky directory, users cannot normally delete or rename other users' files merely because the directory is writable. The file owner, directory owner, or an appropriately privileged process may still do so.

### Special permission examples

\`\`\`bash
chmod 1777 shared-temp
chmod 2770 shared-project
\`\`\`

\`1777\` is appropriate only for directories intended to be writable by all local users, with sticky-bit protection.

## 9. How Linux evaluates file access internally

Linux does not simply check whether a filename says \`777\`.

The kernel evaluates credentials and multiple layers of access control.

\`\`\`text
Process credentials -> parent-directory search -> filesystem permissions/ACLs
-> additional security controls -> allow or deny the operation
\`\`\`

The checks consider filesystem UID/GID, supplementary groups and capabilities, path permissions, ACLs, and controls such as SELinux, AppArmor and mount restrictions.

### Important permission evaluation rules

Under traditional discretionary access control:

1. If the process matches the file owner, the owner permissions apply.
2. Otherwise, matching group permissions are considered, including relevant ACL entries.
3. Otherwise, the others permissions apply.

These classes are not simply added together.

For example, if Alice owns a file but has no owner read permission, she does not automatically gain read access through the \`others\` bits.

Root and processes with appropriate capabilities may bypass certain discretionary permission checks, but they are not exempt from every security mechanism or filesystem restriction.

## 10. Production DevOps use cases

### 10.1 SSH private key permissions

A common private-key configuration is:

\`\`\`bash
chmod 600 ~/.ssh/id_ed25519
chmod 700 ~/.ssh
\`\`\`

Verify:

\`\`\`bash
ls -ld ~/.ssh
ls -l ~/.ssh/id_ed25519
\`\`\`

The SSH client may refuse to use a private key whose permissions expose it to other users.

### 10.2 Application secrets

Suppose an application reads:

\`\`\`text
/etc/myapp/secrets.env
\`\`\`

Configure a dedicated owner and group:

\`\`\`bash
sudo chown root:myapp /etc/myapp/secrets.env
sudo chmod 640 /etc/myapp/secrets.env
\`\`\`

This permits root to modify the file and members of the \`myapp\` group to read it.

Be aware that environment variables and environment files are not complete secret-management solutions. For production, consider a secrets manager, runtime access controls, rotation, and audit logging.

### 10.3 GitHub Actions deployment permissions

A deployment account may need write access to a release directory but should not own every system file.

Example:

\`\`\`bash
sudo install -d \\
  -o deploy \\
  -g deploy \\
  -m 750 \\
  /srv/myapp/releases
\`\`\`

A systemd service can then run the application as a separate, less-privileged identity.

### 10.4 Docker socket security

You may see:

\`\`\`bash
sudo usermod -aG docker deploy
\`\`\`

This can enable a deployment user to interact with the Docker daemon.

**Security warning:** Membership in the \`docker\` group is effectively root-equivalent on typical rootful Docker installations. Do not treat it as a harmless group permission.

For stronger isolation, consider rootless Docker, controlled CI/CD runners, or a dedicated deployment mechanism.

### 10.5 Kubernetes connection

Linux file permissions also matter inside containers.

Examples include:

- Container process UID/GID.
- Writable mounted volumes.
- Kubernetes \`runAsUser\`.
- Kubernetes \`runAsGroup\`.
- Kubernetes \`fsGroup\`.
- Read-only root filesystems.

Kubernetes adds its own security context and storage behavior, so Linux permissions remain essential even after learning container orchestration.

## 11. Troubleshooting permission failures

### Scenario 1: \`Permission denied\` while executing a script

\`\`\`text
bash: ./deploy.sh: Permission denied
\`\`\`

Diagnose:

\`\`\`bash
ls -l deploy.sh
namei -l ./deploy.sh
findmnt -T deploy.sh
\`\`\`

Possible causes:

- Missing execute permission.
- No search permission on a parent directory.
- Filesystem mounted with \`noexec\`.
- SELinux/AppArmor restrictions.

If execute permission is the actual issue:

\`\`\`bash
chmod u+x deploy.sh
\`\`\`

### Scenario 2: Cannot write to application directory

Diagnose:

\`\`\`bash
id
ls -ld /var/lib/myapp
namei -l /var/lib/myapp/data
getfacl /var/lib/myapp
\`\`\`

Fix only the necessary ownership or permissions.

Avoid using \`chmod -R 777\` as a shortcut.

### Scenario 3: ACL entry exists but access is denied

Check:

\`\`\`bash
getfacl report.txt
\`\`\`

Look for:

\`\`\`text
user:bob:rwx
mask::r--
\`\`\`

The mask may be restricting Bob's effective permissions.

Also verify the parent directories and other security policies.

### Scenario 4: Permission denied even as root

Possible causes include:

- Read-only filesystem.
- Immutable attribute.
- SELinux/AppArmor policy.
- NFS root squashing.
- Missing Linux capabilities.
- Container restrictions.

Diagnose:

\`\`\`bash
findmnt -T /path/to/file
lsattr /path/to/file
ls -l /path/to/file
\`\`\`

Then inspect relevant security logs and mount configuration.

### Scenario 5: New files have unexpected permissions

Check:

\`\`\`bash
umask
getfacl .
stat -c '%a %n' .
\`\`\`

Potential causes include process umask, default ACLs, application-requested modes, and filesystem-specific behavior.

## 12. Hands-on practical labs

Practice these in a disposable Linux VM. The commands should operate only on your designated lab directories.

**Permission management lab tracker**

Six practical labs, with five tasks in each.

### Lab 1 · chmod fundamentals

- Create a test file and directory

- Inspect their permissions with ls -l and stat

- Apply numeric modes 600, 640, 644 and 755

- Apply symbolic permission changes

- Explain the resulting permission strings

### Lab 2 · chown and chgrp

- Create two test users and a shared group

- Create a test directory

- Change file ownership using chown

- Change group ownership using chgrp

- Verify ownership with stat and ls

### Lab 3 · umask

- Inspect the current umask

- Set umask 022 and create test objects

- Set umask 077 and create test objects

- Compare resulting modes

- Explain why regular files are not executable by default

### Lab 4 · ACLs

- Create a test file owned by one user

- Grant another user read access with setfacl

- Inspect effective ACL entries

- Test access under a second user

- Remove the ACL and verify access changes

### Lab 5 · SGID and sticky bit

- Create a shared group directory

- Enable SGID and verify group inheritance

- Create a separate world-writable test directory

- Enable the sticky bit

- Test file deletion restrictions between users

### Lab 6 · Production troubleshooting

- Simulate an application write failure

- Diagnose owner, group and path permissions

- Simulate an ACL mask restriction

- Repair permissions with least privilege

- Document root cause, fix and prevention

 

## 13. Interview questions

Try answering each question before checking the relevant section.

- What is the difference between chmod, chown and chgrp?

- What does chmod 755 mean?

- What does chmod 644 mean?

- Why does a directory need execute permission?

- Can a user delete a file without write permission on the file?

- What is umask 027?

- What is the difference between ACL and standard permissions?

- What is the ACL mask?

- What is the purpose of SGID on a directory?

- What does the sticky bit do?

- Why is chmod 777 dangerous?

- Why might root still receive Permission denied?

## 14. Essential command reference

| Command       | Purpose                                   |
| ------------- | ----------------------------------------- |
| \`ls -l\`       | View permissions and ownership            |
| \`stat\`        | Inspect detailed file metadata            |
| \`chmod\`       | Change permission bits                    |
| \`chown\`       | Change file owner and optionally group    |
| \`chgrp\`       | Change file group                         |
| \`umask\`       | View or set creation permission mask      |
| \`getfacl\`     | Inspect ACL entries                       |
| \`setfacl\`     | Modify ACL entries                        |
| \`namei -l\`    | Inspect each component of a path          |
| \`id\`          | Inspect process/user identity information |
| \`groups\`      | Show group memberships                    |
| \`find -perm\`  | Search files by permission bits           |
| \`find -user\`  | Search files by owner                     |
| \`find -group\` | Search files by group                     |
| \`findmnt\`     | Inspect filesystem mounts                 |
| \`lsattr\`      | Inspect supported filesystem attributes   |
| \`chattr\`      | Modify supported filesystem attributes    |

## 15. Production readiness checklist

You should be able to explain and demonstrate all of the following:

- Interpret Linux permission strings and octal modes.
- Explain the different meanings of permissions on files and directories.
- Use \`chmod\` in numeric and symbolic modes.
- Manage ownership using \`chown\` and \`chgrp\`.
- Configure appropriate default permissions using \`umask\`.
- Apply and troubleshoot POSIX ACLs.
- Understand SUID, SGID, and sticky-bit behavior.
- Diagnose \`Permission denied\` errors systematically.
- Design least-privilege access for applications and deployment users.
- Explain why root, Docker group membership, and privileged service accounts require careful controls.

**Final project:** Configure a Linux application server with separate \`admin\`, \`deploy\`, and \`appsvc\` identities. The deployment account should manage releases, the application identity should read code and write only to its data directory, and the administrator should control system configuration. Verify both allowed and denied operations using actual login sessions.

The next module is **Linux Process Management**, covering \`ps\`, \`top\`, \`htop\`, \`kill\`, \`killall\`, \`jobs\`, \`bg\`, \`fg\`, process states, signals, priorities, \`nice\`, \`renice\`, systemd services, and production troubleshooting.
`;

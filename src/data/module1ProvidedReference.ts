// Adapted from the user-supplied Linux users and groups material.
export const module1ProvidedReference = `# User & Group Management · Complete Reference

Your complete User & Group Management content in one guide. Read in order or use the contents list to jump to a section.

> [!IMPORTANT]
> Use a disposable training VM and keep a working administrator session open. Configuration examples are file contents, not shell commands. Review context and placeholders before using a command.

## 1. Linux users and groups — fundamentals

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

### 1.2 What is a Linux group?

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

### 1.3 Types of Linux users

| Type | Description | Example |
| --- | --- | --- |
| Root user | Superuser with UID 0 | root |
| Regular user | Interactive human account | alice, deploy |
| System user | Account used by OS components or services | www-data, systemd-network |
| Service account | Identity dedicated to an application or automation | appsvc, backupsvc |

System and service accounts often have no interactive login shell and may not have usable passwords.

### 1.4 Understanding UID and GID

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

### 1.5 Primary vs supplementary groups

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

## 2. Creating Linux users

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

### 2.2 The adduser command

On Debian and Ubuntu, adduser is typically a higher-level, interactive utility.

Example:

\`\`\`bash
sudo adduser developer2
\`\`\`

It commonly handles home directory creation, password prompts, and account information.

On other distributions, adduser may simply be an alias or equivalent to useradd.

Production recommendation: For automation, use explicit useradd options or an idempotent configuration-management tool such as Ansible rather than relying on interactive prompts.

### 2.3 Creating a user with a custom UID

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

### 2.4 Creating a user with a custom home directory

\`\`\`bash
sudo useradd  -m  -d /srv/home/deployer  -s /bin/bash  deployer
\`\`\`

Check:

\`\`\`bash
getent passwd deployer
ls -ld /srv/home/deployer
\`\`\`

### 2.5 Creating a user without an interactive shell

For a service identity:

\`\`\`bash
sudo useradd  --system  --no-create-home  --shell /usr/sbin/nologin  appsvc
\`\`\`

Some distributions locate nologin at /sbin/nologin; verify using:

\`\`\`bash
command -v nologin
\`\`\`

A non-login shell helps prevent ordinary interactive sessions, but it is not a complete security boundary. The account may still run processes through services or privileged execution mechanisms.

## 3. Modifying and deleting users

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

### 3.2 Lock a user account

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

### 3.3 Delete a user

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

## 4. Group management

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

### 4.2 Add users to groups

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

### 4.3 Remove a user from a group

On Debian/Ubuntu:

\`\`\`bash
sudo deluser alice developers
\`\`\`

Where available:

\`\`\`bash
sudo gpasswd -d alice developers
\`\`\`

Do not use these commands to remove a user's primary group. Primary group changes require usermod -g and a valid replacement group.

### 4.4 Change a primary group

\`\`\`bash
sudo usermod -g developers alice
\`\`\`

This changes the primary GID recorded for the user, but does not automatically repair every existing file's group ownership.

### 4.5 Rename or delete groups

Rename:

\`\`\`bash
sudo groupmod -n engineering developers
\`\`\`

Delete:

\`\`\`bash
sudo groupdel engineering
\`\`\`

A group cannot normally be deleted while it remains the primary group of a local user.

### 4.6 Shared team directory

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

## 5. Understanding Linux user and group configuration files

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

### 5.2 /etc/shadow explained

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

### 5.3 /etc/group explained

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

### 5.4 /etc/gshadow explained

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

### 5.5 Safe editing and validation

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

## 6. Password management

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

### 6.2 Force a password change at next login

\`\`\`bash
sudo chage -d 0 alice
\`\`\`

Or:

\`\`\`bash
sudo passwd -e alice
\`\`\`

This is useful when an administrator has assigned a temporary password.

### 6.3 Configure password aging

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

### 6.4 /etc/login.defs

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

## 7. Password complexity and PAM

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

### 7.2 Password quality with pam_pwquality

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

### 7.3 Account lockout and brute-force protection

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

## 8. Sudo access management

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

### 8.2 Root vs sudo

| Root login | Sudo |
| --- | --- |
| Full privileged session | Per-command privilege elevation |
| Often shared or difficult to attribute | Can be associated with individual accounts |
| Higher risk of accidental privileged actions | Can limit permitted commands |
| Not normally needed for routine SSH administration | Preferred for most administrative workflows |

sudo does not automatically make every command safe. A user granted unrestricted sudo effectively has root-level administrative capabilities.

### 8.3 Give a user sudo access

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

### 8.4 Understanding /etc/sudoers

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

### 8.5 Grant limited sudo privileges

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

### 8.6 Why unrestricted sudo is dangerous

Avoid granting automation accounts:

\`\`\`sudoers
deploy ALL=(ALL) NOPASSWD: ALL
\`\`\`

Unless there is a compelling, reviewed operational requirement, this grants broad root-equivalent capabilities without password prompting.

For CI/CD, prefer narrowly scoped privileges, controlled deployment scripts, immutable artifacts, and well-defined service management.

## 9. Linux authentication and SSH access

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

### 9.2 Configure SSH key authentication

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

### 9.3 How SSH public-key authentication works

\`\`\`text
Client keeps private key -> signs authentication data -> server checks authorized public key
\`\`\`

1. Client establishes an encrypted SSH transport and verifies the server's host key.
2. Client requests public-key authentication for the target account.
3. Client proves possession of the private key by signing SSH authentication data.
4. Server verifies the signature using the authorized public key.
5. Server applies account and SSH access policies before granting access.

The private key is not transmitted to the server.

### 9.4 SSH server hardening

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

## 10. Service account management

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

### 10.2 Running an application using systemd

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

## 11. Production troubleshooting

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

### Scenario 2: User cannot execute sudo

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

### Scenario 3: Group membership changed but access still fails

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

### Scenario 4: User exists but cannot log in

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

### Scenario 5: Application cannot write to a directory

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

### Scenario 6: User deleted but files remain

Linux filesystems generally store numeric UIDs and GIDs, not usernames, as ownership information.

If UID 1500 owned a file and that user is deleted, the file may still show ownership by numeric UID 1500.

Check:

\`\`\`bash
sudo find /srv -xdev -uid 1500 -print
\`\`\`

If a new account later receives UID 1500, it may inherit access to files still owned by that UID.

This is one reason UID reuse must be managed carefully.

## 12. Hands-on labs

These exercises are intended for an isolated Ubuntu or Amazon Linux virtual machine, not an important production server.

Complete the labs in order. Use a test VM with snapshot or recovery access.
Use the lab tasks below as your practical checklist.

### Lab 1 — Create and inspect users

- [ ] Create alice and bob with home directories and Bash shells
- [ ] Set their passwords
- [ ] Verify UIDs, GIDs and login shells
- [ ] Inspect their entries using getent

### Lab 2 — Group-based collaboration

- [ ] Create a developers group
- [ ] Add alice and bob as supplementary members
- [ ] Create /srv/projects/webapp
- [ ] Configure group ownership and setgid
- [ ] Verify access using fresh login sessions

### Lab 3 — Password and account policies

- [ ] Configure password aging for alice
- [ ] Inspect password status with passwd -S
- [ ] Force a password change at next login
- [ ] Temporarily lock the test account and verify its status

### Lab 4 — Restricted sudo access

- [ ] Create a deploy account
- [ ] Create a harmless root-owned test service
- [ ] Allow deploy to restart only that service
- [ ] Validate sudoers and test permitted and denied commands

### Lab 5 — SSH authentication

- [ ] Generate an Ed25519 SSH key pair
- [ ] Install the public key for deploy
- [ ] Verify key-based login
- [ ] Inspect SSH authentication logs
- [ ] Test a deliberately incorrect username and diagnose the failure

### Lab 6 — Service account isolation

- [ ] Create a non-login myapp account
- [ ] Create an application data directory
- [ ] Run a simple service under myapp
- [ ] Verify its effective UID and GID
- [ ] Confirm that the account cannot modify root-owned configuration

### Lab 7 — Incident simulation

- [ ] Create a group-permission failure
- [ ] Diagnose it with id, namei and getfacl
- [ ] Repair the minimum required permission
- [ ] Document the root cause and preventive control

 

## 13. Automating user management with Ansible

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

## 14. Linux user management interview questions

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

## 15. Linux user and group management command reference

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

## 16. Production readiness checklist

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
`;

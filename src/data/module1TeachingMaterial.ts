// Complete Verbatim Teaching Material for Module 1: User & Group Management

export const module1FullMaterial = `# Module 1: User & Group Management – Linux System Administration
**Teaching material**
- Beginner to Intermediate
- DevOps practical focus

This content is structured for teaching Linux administration from the fundamentals to real-world DevOps tasks. It includes concepts, commands, practical demonstrations, examples, and troubleshooting.

---

## 1. Learning objectives
By the end of this module, students should be able to:
1. Understand Linux users and groups.
2. Create, modify, and delete users.
3. Create and manage groups.
4. Understand Linux user and group configuration files.
5. Understand password management and password policies.
6. Configure and manage sudo permissions.
7. Troubleshoot user permission and authentication problems.
8. Perform basic Linux user administration in a production-like environment.

---

## Day 1: Linux Users – Fundamentals

### 1.1 What is a user in Linux?
A user is an identity that allows a person or process to interact with a Linux operating system.

Linux is a multi-user operating system. This means multiple users can access the same system, and each user can have different permissions.

For example, imagine a company with a Linux server:

| Employee | User | Responsibility |
| --- | --- | --- |
| Administrator | admin | Manage the server |
| Developer | dev1 | Develop applications |
| Tester | tester1 | Test applications |
| Database Engineer | dba1 | Manage databases |
| Monitoring | monitor | Monitor server health |

Each user should have access only to the resources required for their work.

**Why do we need multiple users?**
- Security: Prevent unauthorized access.
- Isolation: Keep users' files separate.
- Accountability: Track who performed an action.
- Access control: Assign different permissions.
- Administration: Manage multiple employees efficiently.

### 1.2 Types of Linux users
Linux generally has three categories of users.

#### A. Root user
The root user is the superuser in Linux.
- Has UID 0.
- Has administrative privileges.
- Can modify system configurations.
- Can create and delete users.
- Can install and remove software.
- Can manage permissions and services.

Check the current user:
\`\`\`bash
whoami
\`\`\`

Switch to root:
\`\`\`bash
sudo -i
\`\`\`

Check root user information:
\`\`\`bash
id root
\`\`\`

#### B. Regular users
Regular users are created for humans who need to access the Linux system.

Examples:
- Developers
- Testers
- System operators
- Application administrators

They normally have limited permissions.

#### C. System users
System users are created for operating system services and applications.

Examples:
- \`www-data\` – Web server processes on many Debian-based systems.
- \`mysql\` – MySQL service.
- \`sshd\` – SSH service account on some distributions.

These users help services run without requiring root privileges.

**Important:** System users are not normally intended for interactive login.

### 1.3 What is UID?
UID stands for User ID.

Every Linux user has a unique numeric identifier.

For example:

| User | UID |
| --- | --- |
| root | 0 |
| ubuntu | 1000 |
| developer | 1001 |
| tester | 1002 |

Linux internally identifies users using UID values.

Check a user's UID:
\`\`\`bash
id developer
\`\`\`

Example output:
\`\`\`
uid=1001(developer) gid=1001(developer) groups=1001(developer)
\`\`\`

Here:
- \`uid=1001\`: User ID.
- \`gid=1001\`: Primary Group ID.
- \`groups\`: Groups to which the user belongs.

### 1.4 Important commands to identify users

| Command | Purpose |
| --- | --- |
| whoami | Display current username |
| id | Display UID, GID and groups |
| who | Display logged-in users |
| w | Show logged-in users and their activity |
| users | Display currently logged-in usernames |
| last | Show login history |
| getent passwd | Display user account database entries |
| getent group | Display group database entries |

Practical demonstration:
\`\`\`bash
whoami
id
who
w
last
\`\`\`

---

## Day 2: Creating, Modifying and Deleting Users

### 2.1 Creating a user
Linux provides two commonly used commands:
- useradd
- adduser

**Using useradd**

Create a user:
\`\`\`bash
sudo useradd john
\`\`\`

Set the password:
\`\`\`bash
sudo passwd john
\`\`\`

Verify the user:
\`\`\`bash
id john
\`\`\`

Check whether the user exists:
\`\`\`bash
getent passwd john
\`\`\`

**Using adduser**
On Debian and Ubuntu, adduser provides an interactive interface.
\`\`\`bash
sudo adduser john
\`\`\`

It typically asks for:
- Password
- Full name
- Room number
- Phone information

The exact behavior depends on the Linux distribution.

### 2.2 Understanding user creation options
Create a user with a home directory:
\`\`\`bash
sudo useradd -m john
\`\`\`

Create a user with a specific home directory:
\`\`\`bash
sudo useradd -m -d /home/developer developer
\`\`\`

Create a user with a specific shell:
\`\`\`bash
sudo useradd -m -s /bin/bash developer
\`\`\`

Create a user with a custom UID:
\`\`\`bash
sudo useradd -m -u 1500 developer
\`\`\`

Create a user with a specific primary group:
\`\`\`bash
sudo useradd -m -g developers developer
\`\`\`

Create a user with supplementary groups:
\`\`\`bash
sudo useradd -m -G docker,sudo developer
\`\`\`

**Note:** The groups must already exist. On Ubuntu, the administrative group is commonly \`sudo\`; on RHEL-based systems, it is commonly \`wheel\`.

### 2.3 Modifying an existing user
The \`usermod\` command modifies an existing user account.

Change username:
\`\`\`bash
sudo usermod -l newjohn john
\`\`\`

Change home directory:
\`\`\`bash
sudo usermod -d /home/newjohn -m newjohn
\`\`\`

Change login shell:
\`\`\`bash
sudo usermod -s /bin/bash john
\`\`\`

Change UID:
\`\`\`bash
sudo usermod -u 1600 john
\`\`\`

Add a user to a group:
\`\`\`bash
sudo usermod -aG developers john
\`\`\`

Remove supplementary group membership:
\`\`\`bash
sudo gpasswd -d john developers
\`\`\`

**Important difference:**
\`\`\`bash
sudo usermod -G developers john
\`\`\`
This replaces the user's supplementary group list.

\`\`\`bash
sudo usermod -aG developers john
\`\`\`
This appends the group without removing existing supplementary memberships.

Always understand this difference before executing commands on production servers.

### 2.4 Deleting users
Delete a user:
\`\`\`bash
sudo userdel john
\`\`\`

Delete a user along with their home directory and mail spool:
\`\`\`bash
sudo userdel -r john
\`\`\`

Check whether the user still exists:
\`\`\`bash
getent passwd john
\`\`\`

**Real-world scenario:** An employee leaves the organization. The administrator must disable their access, review ownership of their files, and then delete the account according to the organization's retention policy.

### 2.5 Locking and unlocking users
Lock an account:
\`\`\`bash
sudo passwd -l john
\`\`\`

Unlock an account:
\`\`\`bash
sudo passwd -u john
\`\`\`

Check account status:
\`\`\`bash
sudo passwd -S john
\`\`\`

Another way to lock login access:
\`\`\`bash
sudo usermod -L john
\`\`\`

Unlock:
\`\`\`bash
sudo usermod -U john
\`\`\`

**Note:** Password locking is not a complete substitute for disabling every authentication method. SSH keys and other authentication configurations may need separate attention.

---

## Day 3: Linux Groups Management

### 3.1 What is a group?
A group is a collection of users.

Instead of assigning permissions individually to every user, administrators can assign permissions to a group.

**Example:**
Imagine a company with five developers.

Without groups:
- Give permission to developer1.
- Give permission to developer2.
- Give permission to developer3.
- Give permission to developer4.
- Give permission to developer5.

With groups:
Create one group called developers and add all five users.
Assign directory access to that group.
All members can access the shared directory according to its permissions.

### 3.2 Types of groups

**Primary group**
Every Linux user has one primary group.
It is the default group associated with files created by that user, unless group settings such as the parent directory's setgid bit change the behavior.

**Supplementary group**
A user can belong to multiple additional groups.

For example:
- User: john
- Primary group: john
- Supplementary groups:
  - developers
  - docker
  - monitoring

Check group memberships:
\`\`\`bash
id john
\`\`\`

### 3.3 Creating groups
Create a group:
\`\`\`bash
sudo groupadd developers
\`\`\`

Create another group:
\`\`\`bash
sudo groupadd testers
\`\`\`

Verify:
\`\`\`bash
getent group developers
\`\`\`

### 3.4 Adding users to groups
Add a user to a supplementary group:
\`\`\`bash
sudo usermod -aG developers john
\`\`\`

Add multiple users individually:
\`\`\`bash
sudo usermod -aG developers john
sudo usermod -aG developers david
sudo usermod -aG developers mike
\`\`\`

Check group membership:
\`\`\`bash
groups john
\`\`\`
Or:
\`\`\`bash
id john
\`\`\`

### 3.5 Changing primary group
\`\`\`bash
sudo usermod -g developers john
\`\`\`

Verify:
\`\`\`bash
id john
\`\`\`

### 3.6 Removing users from groups
\`\`\`bash
sudo gpasswd -d john developers
\`\`\`

### 3.7 Deleting groups
\`\`\`bash
sudo groupdel developers
\`\`\`
A group cannot normally be deleted while it is the primary group of an existing user.

### 3.8 Group management commands

| Command | Purpose |
| --- | --- |
| groupadd | Create a group |
| groupdel | Delete a group |
| groupmod | Modify a group |
| gpasswd | Manage group membership |
| groups | Display group memberships |
| id | Display user and group IDs |
| getent group | Query group database |

---

## Day 4: Linux Account Configuration Files
This is one of the most important topics in Linux administration.

Linux stores user and group information in configuration files.

The three important files are:
1. \`/etc/passwd\`
2. \`/etc/shadow\`
3. \`/etc/group\`

### 4.1 Understanding /etc/passwd
Location: \`/etc/passwd\`

This file stores basic user account information.

View its contents:
\`\`\`bash
cat /etc/passwd
\`\`\`

Example:
\`\`\`
john:x:1001:1001:John Developer:/home/john:/bin/bash
\`\`\`

Understand each field:
\`/etc/passwd\` structure:
- \`john\`: Username
- \`x\`: Password placeholder
- \`1001\`: UID
- \`1001\`: Primary GID
- \`John Developer\`: GECOS / user information
- \`/home/john\`: Home directory
- \`/bin/bash\`: Login shell

The seven fields are separated by colons (\`:\`).

Why is the password field \`x\`?
Modern Linux systems generally store password hashes in \`/etc/shadow\`, not directly in \`/etc/passwd\`.

### 4.2 Understanding /etc/shadow
Location: \`/etc/shadow\`

This file stores password hashes and password aging information.

View it using administrative privileges:
\`\`\`bash
sudo cat /etc/shadow
\`\`\`

Example structure:
\`\`\`
john:$y$j9T$hashedpassword:20000:0:99999:7:::
\`\`\`

Important fields:

| Field | Meaning |
| --- | --- |
| Username | Account name |
| Password hash | Hashed password |
| Last changed | Last password change date |
| Minimum days | Minimum password age |
| Maximum days | Maximum password age |
| Warning days | Days before expiry to warn |
| Inactive | Days after expiry before disabling |
| Expiry date | Account expiration date |
| Reserved | Reserved field |

Important concepts:
- Password hashes are not plain-text passwords.
- \`/etc/shadow\` is restricted because it contains sensitive authentication data.
- Never share its contents publicly.
- A locked password is commonly represented by a special marker such as \`!\`.

### 4.3 Understanding /etc/group
Location: \`/etc/group\`

View:
\`\`\`bash
cat /etc/group
\`\`\`

Example:
\`\`\`
developers:x:2001:john,david,mike
\`\`\`

Field structure:
\`group_name:password:GID:members\`

Explanation:

| Field | Value | Meaning |
| --- | --- | --- |
| Group name | developers | Group name |
| Password | x | Password placeholder |
| GID | 2001 | Group ID |
| Members | john,david,mike | Supplementary members |

Practical demonstration:

Create a group and add users:
\`\`\`bash
sudo groupadd developers
sudo usermod -aG developers john

getent group developers
\`\`\`

Now inspect the configuration:
\`\`\`bash
grep developers /etc/group
\`\`\`

### 4.4 Compare the three files

| File | Purpose |
| --- | --- |
| /etc/passwd | User account information |
| /etc/shadow | Password hashes and aging policies |
| /etc/group | Group information and supplementary members |

Remember:
- \`passwd\` = Who is the user?
- \`shadow\` = What is the password authentication information?
- \`group\` = Which group does the user belong to?

---

## Day 5: Password Management and Password Policies

### 5.1 Setting a password
Set a user's password:
\`\`\`bash
sudo passwd john
\`\`\`

Change your own password:
\`\`\`bash
passwd
\`\`\`

Check password status:
\`\`\`bash
sudo passwd -S john
\`\`\`

### 5.2 Password expiration
Linux provides the \`chage\` command to manage password aging.

Check password aging:
\`\`\`bash
sudo chage -l john
\`\`\`

Set password expiration to 90 days:
\`\`\`bash
sudo chage -M 90 john
\`\`\`

Set minimum password age:
\`\`\`bash
sudo chage -m 7 john
\`\`\`

Set warning period:
\`\`\`bash
sudo chage -W 7 john
\`\`\`

Set account expiration date:
\`\`\`bash
sudo chage -E 2027-01-31 john
\`\`\`

Force password change at next login:
\`\`\`bash
sudo chage -d 0 john
\`\`\`

### 5.3 Password policy components

| Policy | Meaning |
| --- | --- |
| Minimum length | Minimum number of characters |
| Complexity | Requirements for password composition |
| Password aging | How long a password remains valid |
| Password history | Prevent password reuse |
| Account lockout | Temporarily block repeated failed login attempts |
| Expiration | Set an account expiration date |

### 5.4 Password complexity with PAM
PAM stands for Pluggable Authentication Modules.

It provides a configurable authentication framework in Linux.

Depending on the distribution, password policies can be configured through PAM modules such as:
- \`pam_pwquality\`
- \`pam_pwhistory\`
- \`pam_faillock\`

On Ubuntu/Debian, password configuration may be managed through:
\`/etc/pam.d/common-password\`

On RHEL-based systems, configuration often involves:
\`/etc/security/pwquality.conf\`

Example password quality settings:
\`\`\`
minlen = 12
minclass = 3
\`\`\`

These settings define a minimum password length and minimum number of character classes, subject to the installed PAM configuration.

**Important:** PAM configuration differs between distributions and versions. Do not blindly overwrite PAM configuration files on production systems.

### 5.5 Account lockout
On systems configured with \`pam_faillock\`, repeated failed authentication attempts can trigger an account lockout.

Example configuration concepts:
\`\`\`
deny = 5
unlock_time = 600
\`\`\`

Meaning:
- Five failed attempts trigger a lockout.
- The lockout duration is 600 seconds.

This requires the appropriate PAM module and configuration to be enabled.

---

## Day 6: Sudo Access Management

### 6.1 What is sudo?
sudo stands for Superuser Do.

It allows an authorized user to execute commands with elevated privileges.

Example:
\`\`\`bash
sudo apt update
\`\`\`
Without sudo, a regular user might receive a permission-denied error.

### 6.2 Why do we need sudo?
Imagine a company with ten developers.

Should every developer receive root access?

No.

Developers might need permission to restart a particular application, but they should not be allowed to delete system users or modify sensitive security settings.

Sudo allows administrators to provide controlled administrative privileges.

### 6.3 Check sudo access
Check whether a user has sudo permissions:
\`\`\`bash
sudo -l -U john
\`\`\`

Check your own sudo permissions:
\`\`\`bash
sudo -l
\`\`\`

Check sudo group:
\`\`\`bash
getent group sudo
\`\`\`

On RHEL-based systems:
\`\`\`bash
getent group wheel
\`\`\`

### 6.4 Add user to sudo group
Ubuntu/Debian:
\`\`\`bash
sudo usermod -aG sudo john
\`\`\`

RHEL/CentOS:
\`\`\`bash
sudo usermod -aG wheel john
\`\`\`

Verify:
\`\`\`bash
groups john
\`\`\`
The sudo policy must also authorize the relevant group.

### 6.5 Understanding sudoers
Main configuration file:
\`/etc/sudoers\`

Never edit this file using a normal text editor.

Use:
\`\`\`bash
sudo visudo
\`\`\`

Why?
\`visudo\` checks syntax and helps prevent invalid sudo configuration that could lock administrators out.

### 6.6 Sudoers syntax
Example:
\`\`\`
john ALL=(ALL:ALL) ALL
\`\`\`

Understand the fields:

| Field | Meaning |
| --- | --- |
| john | Username |
| ALL | All hosts |
| (ALL:ALL) | All users and groups as execution identities |
| ALL | All commands |

This grants broad administrative access.

### 6.7 Give restricted sudo access
Suppose a developer only needs to restart Nginx.

Use a dedicated sudoers configuration file:
\`\`\`bash
sudo visudo -f /etc/sudoers.d/developer
\`\`\`

Add:
\`\`\`
john ALL=(root) /usr/bin/systemctl restart nginx
\`\`\`

Now the user can run the specified command:
\`\`\`bash
sudo systemctl restart nginx
\`\`\`

Verify the permission:
\`\`\`bash
sudo -l -U john
\`\`\`

**Security best practice:** Avoid giving unnecessary \`NOPASSWD: ALL\` permissions. Be especially careful with commands that allow arbitrary arguments or can execute other programs.

---

## Day 7: Real-World Linux Administration Lab
**Hands-on practical**

**Scenario: IT department user management**
You are a Linux System Administrator at a software company.

The company has three departments:
- Development
- Testing
- Operations

Your responsibility is to create users, assign groups, configure passwords, and provide restricted sudo permissions.

**Step 1: Create groups**
\`\`\`bash
sudo groupadd developers
sudo groupadd testers
sudo groupadd operations
\`\`\`

**Step 2: Create users**
\`\`\`bash
sudo useradd -m -s /bin/bash john
sudo useradd -m -s /bin/bash david
sudo useradd -m -s /bin/bash mike
\`\`\`

**Step 3: Set passwords**
\`\`\`bash
sudo passwd john
sudo passwd david
sudo passwd mike
\`\`\`

**Step 4: Assign group memberships**
\`\`\`bash
sudo usermod -aG developers john
sudo usermod -aG developers david
sudo usermod -aG testers mike
\`\`\`

**Step 5: Configure password aging**
\`\`\`bash
sudo chage -M 90 john
sudo chage -W 7 john
\`\`\`

**Step 6: Give restricted sudo access**
Create a sudoers configuration:
\`\`\`bash
sudo visudo -f /etc/sudoers.d/operations
\`\`\`
Add the required command permissions for an operations user.

**Step 7: Verify everything**
\`\`\`bash
id john
id david
id mike

getent group developers
getent group testers
getent group operations

sudo chage -l john
sudo -l -U john
\`\`\`

**Expected result**

| User | Department | Access |
| --- | --- | --- |
| john | Developers | Developer resources |
| david | Developers | Developer resources |
| mike | Testers | Testing resources |

---

## 8. Troubleshooting – Real DevOps Scenarios
These are the kinds of problems Linux administrators encounter in real environments.

| Problem | Possible reason | Investigation |
| --- | --- | --- |
| User cannot log in | Account locked | \`passwd -S username\` |
| User cannot use sudo | Missing sudo group or policy | \`sudo -l -U username\` |
| Permission denied | Incorrect file permissions | \`ls -l\` |
| User cannot access shared folder | Missing group membership | \`id username\` |
| User cannot log in using SSH | Invalid shell or SSH configuration | Check \`getent passwd\` and SSH logs |
| Password expired | Password aging policy | \`chage -l username\` |
| User does not see new group | Old login session | Start a new login session |

Useful troubleshooting commands:
\`\`\`bash
id username
groups username
getent passwd username
getent group groupname
sudo passwd -S username
sudo chage -l username
sudo -l -U username
\`\`\`

On Ubuntu, check authentication logs:
\`\`\`bash
sudo tail -f /var/log/auth.log
\`\`\`

On RHEL-based systems:
\`\`\`bash
sudo tail -f /var/log/secure
\`\`\`

Some systems use the system journal instead:
\`\`\`bash
sudo journalctl -u ssh
\`\`\`

---

## 9. Linux User Management – Command Cheat Sheet

| Task | Command |
| --- | --- |
| Create user | \`useradd -m username\` |
| Delete user | \`userdel username\` |
| Delete user and home | \`userdel -r username\` |
| Set password | \`passwd username\` |
| Modify user | \`usermod\` |
| Lock account | \`passwd -l username\` |
| Unlock account | \`passwd -u username\` |
| Create group | \`groupadd groupname\` |
| Delete group | \`groupdel groupname\` |
| Add group membership | \`usermod -aG groupname username\` |
| Remove group membership | \`gpasswd -d username groupname\` |
| Change primary group | \`usermod -g groupname username\` |
| Display user details | \`id username\` |
| Display groups | \`groups username\` |
| View user database | \`cat /etc/passwd\` |
| View group database | \`cat /etc/group\` |
| View password aging | \`chage -l username\` |
| Edit sudo permissions | \`visudo\` |

---

## 10. Knowledge Check – Questions for Students
1. What is the difference between root and a regular user?
2. What is UID and GID?
3. What is the difference between primary and supplementary groups?
4. What is the purpose of /etc/passwd?
5. Why are password hashes stored in /etc/shadow?
6. What is the purpose of /etc/group?
7. What is the difference between useradd and adduser?
8. What is the difference between usermod -G and usermod -aG?
9. What is the purpose of the chage command?
10. What is PAM?
11. What is sudo?
12. Why should we use visudo instead of directly editing /etc/sudoers?
13. What is the difference between locking an account and deleting an account?
14. Why should developers not receive unrestricted root access?
15. How would you troubleshoot a user who cannot execute sudo commands?

---

## 11. Recommended Teaching Schedule

| Day | Topic | Practical focus |
| --- | --- | --- |
| Day 1 | Linux users, UID, root, system users | Inspect existing users |
| Day 2 | Create, modify and delete users | User lifecycle management |
| Day 3 | Group management | Department-based access |
| Day 4 | /etc/passwd, /etc/shadow, /etc/group | Inspect account databases |
| Day 5 | Password policies and PAM | Password aging and lockout |
| Day 6 | Sudo and sudoers | Restricted administrative access |
| Day 7 | Complete administration lab | Company user management simulation |
`;


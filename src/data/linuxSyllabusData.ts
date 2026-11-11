import type { Module } from '../types';
import { module1FullMaterial } from './module1TeachingMaterial';

export const linuxSyllabusModules: Module[] = [
  {
    id: "m1",
    courseId: "c1",
    title: "1. User & Group Management",
    order: 1,
    lessons: [
      {
        id: "l_1_1",
        moduleId: "m1",
        title: "User Account Lifecycle & Management (useradd, usermod, userdel)",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 1,
        description: "Linux user fundamentals (UID 0 vs regular vs system users), account provisioning with useradd/adduser, home directory structures, usermod modifications, userdel cleanup, and account locking.",
        content: `# Module 1: User & Group Management – Linux System Administration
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

**Note:** Password locking is not a complete substitute for disabling every authentication method. SSH keys and other authentication configurations may need separate attention.`
      },
      {
        id: "l_1_2",
        moduleId: "m1",
        title: "Group Governance & Membership (groupadd, usermod -aG)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Linux group architecture (GID, primary vs supplementary groups), creating project groups, adding users to groups via usermod -aG, groupmod, and group-based access control.",
        content: `## Day 3: Linux Groups Management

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
| getent group | Query group database |`
      },
      {
        id: "l_1_3",
        moduleId: "m1",
        title: "Account Configuration Files (/etc/passwd, /etc/shadow, /etc/group)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 3,
        description: "Deep-dive architectural breakdown into the 7 fields of /etc/passwd, shadow password hashing/salting in /etc/shadow, and group registries in /etc/group.",
        content: `## Day 4: Linux Account Configuration Files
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
- \`group\` = Which group does the user belong to?`
      },
      {
        id: "l_1_4",
        moduleId: "m1",
        title: "Password Policies & Security Governance (chage, PAM, Lockouts)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 4,
        description: "Implementing enterprise password aging policies with chage, minimum/maximum days, password complexity governance, PAM rules, and temporary account lockout strategies.",
        content: `## Day 5: Password Management and Password Policies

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

This requires the appropriate PAM module and configuration to be enabled.`
      },
      {
        id: "l_1_5",
        moduleId: "m1",
        title: "Sudo Privileges & Administrative Access (visudo, /etc/sudoers)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "Managing root privilege escalation, safe sudoers configuration with visudo, /etc/sudoers.d modular rules, group-level sudo delegation, and restricted command allowances.",
        content: `## Day 6: Sudo Access Management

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

**Security best practice:** Avoid giving unnecessary \`NOPASSWD: ALL\` permissions. Be especially careful with commands that allow arbitrary arguments or can execute other programs.`
      },
      {
        id: "l_1_6",
        moduleId: "m1",
        title: "Hands-On Practical Lab: IT Department User Infrastructure",
        type: "exercise",
        duration: "45 min",
        isCompleted: false,
        order: 6,
        description: "End-to-end practical scenario: configure 10 employee accounts across developers, testers, administrators, and support groups with directory quotas and permissions.",
        content: `## Day 7: Real-World Linux Administration Lab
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
| mike | Testers | Testing resources |`
      },
      {
        id: "l_1_7",
        moduleId: "m1",
        title: "Troubleshooting & DevOps Incident Triage (Auth Logs & Errors)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 7,
        description: "DevOps incident triage: diagnosing locked accounts, permission denied errors, expired passwords, sudoers syntax corruption, and analyzing /var/log/auth.log.",
        content: `## 8. Troubleshooting – Real DevOps Scenarios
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
\`\`\``
      },
      {
        id: "l_1_8",
        moduleId: "m1",
        title: "Command Cheat Sheet, Knowledge Check & 7-Day Schedule",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 8,
        description: "Quick command lookup reference, 15 student assessment questions with detailed answers, key takeaways, and a 7-day structured learning roadmap.",
        content: `## 9. Linux User Management – Command Cheat Sheet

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
| Day 7 | Complete administration lab | Company user management simulation |`
      },
      {
        id: "l_1_quiz",
        moduleId: "m1",
        title: "Module 1 Official Certification Exam (20 Questions · Proctored)",
        type: "quiz",
        duration: "25 min",
        isCompleted: false,
        order: 9,
        description: "Comprehensive 20-question certification exam on Linux User & Group Administration. Strict single-attempt policy with live proctoring (max 2 screen switches allowed).",
      }
    ]
  },
  {
    id: "m2",
    courseId: "c1",
    title: "2. File & Directory Management",
    order: 2,
    lessons: [
      {
        id: "l_2_1",
        moduleId: "m2",
        title: "Topic 1: File Operations (Create, Move, Copy, Delete & Search)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 1,
        description: "Complete guide to Linux file & directory operations: touch, mkdir, pathing (absolute vs relative), ls, cp, mv, rm, wildcards (glob patterns), and building realistic web app structures.",
        content: `# Topic 1: Create, Move, Copy & Delete Files
**25-minute core lesson · DevOps practical focus**

---

### 1.1 What is a file in Linux?
A file is a named object used to store information.

**Examples:**
- Text files
- Configuration files
- Application files
- Log files
- Scripts
- Images
- Videos
- Database files

In Linux, almost everything is represented through the filesystem. However, not everything is a regular file: directories, symbolic links, device files, FIFOs and sockets are also filesystem object types.

For example, consider a web application running on an Ubuntu server:
\`\`\`text
/var/www/myapp/
    app.py
    requirements.txt
    config.yaml
    logs/
    backup/
\`\`\`

**Here:**
- \`app.py\` contains application code.
- \`requirements.txt\` contains dependencies.
- \`config.yaml\` contains configuration.
- \`logs/\` stores application logs.
- \`backup/\` stores backup files.

A Linux administrator must know how to create, organize, copy, move and delete these files.

---

### 1.2 What is a directory?
A directory is a special filesystem object that organizes files and other directories.

Think of it like folders on Windows or macOS.

**Example:**
\`\`\`text
/home/
    john/
        Documents/
        Downloads/
        Projects/
            app.py
            config.yaml
\`\`\`

The directory structure is hierarchical, meaning directories can contain other directories.

---

### 1.3 Understanding Linux paths
Before learning file commands, students must understand paths. A path tells Linux where a file or directory is located.

#### A. Absolute path
An absolute path starts from the root directory \`/\`.
\`\`\`text
/home/john/Documents/file.txt
\`\`\`
It identifies the complete location of the file.

**Other examples:**
- \`/etc/ssh/sshd_config\`
- \`/var/log/syslog\`
- \`/usr/bin/python3\`

#### B. Relative path
A relative path starts from the current working directory. For example, suppose your current location is \`/home/john/\`. Then:
\`\`\`text
Documents/file.txt
\`\`\`
is a relative path.

#### Important path symbols:

| Symbol | Meaning | Example |
| --- | --- | --- |
| \`/\` | Root directory | \`cd /\` |
| \`.\` | Current directory | \`./script.sh\` |
| \`..\` | Parent directory | \`cd ..\` |
| \`~\` | Current user's home directory | \`cd ~\` |
| \`-\` | Previous working directory | \`cd -\` |

**What is pwd?**
\`pwd\` stands for **Print Working Directory**. It displays your current location:
\`\`\`bash
pwd
\`\`\`

**What is cd?**
\`cd\` stands for **Change Directory**:
\`\`\`bash
cd /var/log
\`\`\`

---

### 1.4 Creating files using touch
The \`touch\` command is used to create an empty file if it does not exist.

**Syntax:**
\`\`\`bash
touch filename
\`\`\`

**Examples:**
\`\`\`bash
# Create a single file
touch file1.txt

# Create multiple files at once
touch file1.txt file2.txt file3.txt

# Create files using an absolute or relative path
touch /tmp/test.txt

# Create several files with a naming pattern
touch log1.txt log2.txt log3.txt

# Verify
ls -l
\`\`\`

> [!NOTE]
> **What happens if the file already exists?**
> \`touch\` does not erase the file's contents. Instead, it updates its access and modification timestamps.
> Check timestamps:
> \`\`\`bash
> stat file1.txt
> \`\`\`
> This is useful when administrators need to inspect or update file timestamps.

---

### 1.5 Creating directories using mkdir
\`mkdir\` stands for **Make Directory**.

**Syntax:**
\`\`\`bash
mkdir directory_name
\`\`\`

**Examples:**
\`\`\`bash
mkdir projects
mkdir frontend backend database
\`\`\`

#### Create nested directories using \`-p\`:
Suppose you want to create:
\`\`\`text
projects/devops/linux/assignments/
\`\`\`

You can use:
\`\`\`bash
mkdir -p projects/devops/linux/assignments
\`\`\`
The \`-p\` option creates missing parent directories automatically. Without \`-p\`, creating a nested directory fails if its parent directories do not exist.

**Create multiple nested directories:**
\`\`\`bash
mkdir -p company/development
mkdir -p company/testing
mkdir -p company/operations
\`\`\`

**Verify:**
\`\`\`bash
tree company
\`\`\`
*(If tree is not installed: \`sudo apt install tree\`)*

---

### 1.6 Listing files using ls
The \`ls\` command displays files and directories.

| Command | Purpose |
| --- | --- |
| \`ls\` | List files |
| \`ls -l\` | Detailed listing |
| \`ls -a\` | Include hidden files |
| \`ls -lh\` | Human-readable file sizes |
| \`ls -lt\` | Sort by modification time |
| \`ls -R\` | List recursively |
| \`ls -lah\` | Detailed listing including hidden files |

**Example:**
\`\`\`bash
ls -lah /var/log
\`\`\`

**Understand the output breakdown:**
\`\`\`text
-rw-r--r-- 1 root root  5.2K Nov 7 app.log
\`\`\`
- \`-rw-r--r--\`: File type and permissions.
- \`1\`: Hard link count.
- \`root\`: Owner user.
- \`root\`: Owner group.
- \`5.2K\`: File size.
- \`Nov 7\`: Modification timestamp.
- \`app.log\`: Filename.

---

### 1.7 Copying files using cp
\`cp\` stands for **Copy**.

**Syntax:**
\`\`\`bash
cp source destination
\`\`\`

**Examples:**
\`\`\`bash
# Create file2.txt as a copy of file1.txt
cp file1.txt file2.txt

# Copy a file into another directory
cp file1.txt /home/john/Documents/

# Copy multiple files
cp file1.txt file2.txt /backup/
\`\`\`

#### Important cp options:
- **Copy with a new name:** \`cp app.py app_backup.py\`
- **Copy a directory recursively (\`-r\`):** \`cp -r frontend frontend_backup\`
- **Preserve file attributes (\`-p\`):** \`cp -p config.yaml backup_config.yaml\` (preserves timestamps and permissions)
- **Archive mode (\`-a\`):** \`cp -a /var/www/myapp /backup/myapp\` (preserves metadata, recurses, preserves symlinks)
- **Interactive copy (\`-i\`):** \`cp -i file1.txt file2.txt\` (prompts before overwriting)
- **Verbose copy (\`-v\`):** \`cp -v file1.txt /backup/\` (prints copied filenames)

#### Real-world DevOps example:
Before updating production configs, always create a timestamped or backup copy:
\`\`\`bash
sudo cp -p /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup
\`\`\`

---

### 1.8 Moving and renaming files using mv
\`mv\` stands for **Move**.

**Syntax:**
\`\`\`bash
mv source destination
\`\`\`

**Examples:**
\`\`\`bash
# Move file into directory
mv app.py /home/john/projects/

# Rename a file
mv oldname.txt newname.txt

# Move and rename simultaneously
mv app.py /backup/application.py

# Move multiple files
mv file1.txt file2.txt /backup/
\`\`\`

#### Important mv options:

| Option | Purpose |
| --- | --- |
| \`-i\` | Ask before overwriting |
| \`-f\` | Force operation (suppress prompts) |
| \`-v\` | Display operation details |
| \`-n\` | Do not overwrite existing files |

#### How is mv different from cp?

| cp | mv |
| --- | --- |
| Copies the file | Moves the file |
| Original remains | Original location becomes empty |
| Can create duplicates | Changes location or name |
| Used for backup | Used for organization |

> [!NOTE]
> Moving within the same filesystem changes the directory entry without copying file data blocks (atomic fast operation). Moving across filesystems requires copying all data blocks and unlinking the source.

---

### 1.9 Deleting files using rm
\`rm\` stands for **Remove**.

\`\`\`bash
# Delete file
rm file1.txt

# Delete multiple files
rm file1.txt file2.txt

# Interactive deletion (prompts confirmation)
rm -i file1.txt

# Force deletion
rm -f file1.txt

# Recursive directory deletion
rm -r directory_name

# Recursive forced deletion
rm -rf directory_name
\`\`\`

> [!WARNING]
> \`rm -rf\` is dangerous. A wrong path, unquoted variable expansion, or missing safeguard can cause irreversible catastrophic data loss. Never experiment on production servers.

#### Removing empty directories:
\`\`\`bash
rmdir empty_directory
\`\`\`
Unlike \`rm -r\`, \`rmdir\` guarantees only empty directories can be deleted.

---

### 1.10 Understanding wildcard patterns (glob patterns)

| Pattern | Meaning | Example |
| --- | --- | --- |
| \`*\` | Zero or more characters | \`ls *.log\` |
| \`?\` | Exactly one character | \`ls file?.txt\` (matches file1.txt, not file10.txt) |
| \`[abc]\` | One listed character | \`ls file[123].txt\` |
| \`[0-9]\` | One digit | \`ls file[0-9].log\` |
| \`[a-z]\` | One lowercase letter | \`ls [a-z]*\` |

> [!IMPORTANT]
> The shell expands glob patterns before passing arguments to the command binary. For example, \`rm *.log\` is expanded by Bash into matching filenames before \`rm\` is invoked.

---

### 1.11 Practical demonstration – Build a project directory
\`\`\`bash
# Step 1: Create the project directory skeleton
mkdir -p ~/linux-lab/project/{frontend,backend,logs,backup,config}

# Step 2: Create files
touch ~/linux-lab/project/frontend/index.html
touch ~/linux-lab/project/backend/app.py
touch ~/linux-lab/project/backend/requirements.txt
touch ~/linux-lab/project/config/app.conf
touch ~/linux-lab/project/logs/app.log

# Step 3: Inspect the tree
tree ~/linux-lab/project

# Step 4: Copy the application backend
cp -r ~/linux-lab/project/backend ~/linux-lab/project/backup/

# Step 5: Rename configuration file
mv ~/linux-lab/project/config/app.conf ~/linux-lab/project/config/production.conf

# Step 6: Create multiple log files
touch ~/linux-lab/project/logs/app1.log
touch ~/linux-lab/project/logs/app2.log
touch ~/linux-lab/project/logs/app3.log

# Step 7: List log files using wildcards
ls ~/linux-lab/project/logs/*.log

# Step 8: Delete temporary files using glob patterns
touch ~/linux-lab/project/logs/temp1.tmp
touch ~/linux-lab/project/logs/temp2.tmp
rm ~/linux-lab/project/logs/*.tmp

# Step 9: Verify the final structure
tree ~/linux-lab/project
\`\`\``
      },
      {
        id: "l_2_2",
        moduleId: "m2",
        title: "Topic 2: Links & Inodes (Hard Links vs Symbolic Links)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Deep dive into Linux links: filesystem inodes, metadata tracking, hard links (ln), soft links (ln -s), link counts, dangling symlinks, and zero-downtime DevOps releases.",
        content: `# Topic 2: Hard Links vs Soft Links
**Intermediate Linux concepts · DevOps practical focus**

---

### 2.1 What is a link in Linux?
A link is a way to access a file through another directory entry or pathname.

Imagine you have a file:
\`\`\`text
/home/john/project/app.py
\`\`\`
You want to access the same file from:
\`\`\`text
/home/john/backup/app.py
\`\`\`
Instead of duplicating the file and consuming double the disk space, Linux allows you to create a link.

**This is useful because:**
- Multiple locations can refer to the same data without duplication.
- Applications can access files through standardized shortcut paths.
- System administrators can update releases without modifying application configurations.

Linux supports two major types of links:
1. **Hard links**
2. **Symbolic links (soft links)**

---

### 2.2 What is an inode?
An inode is a filesystem data structure that stores metadata about a filesystem object.

**It contains information such as:**
- File type (regular, directory, symlink, socket, block, char)
- File permissions (e.g., \`0644\`)
- Owner UID & Group GID
- File size in bytes
- Timestamps: Access (\`atime\`), Modify (\`mtime\`), Change (\`ctime\`)
- Data block pointers on disk
- Link count (number of directory entries pointing to this inode)

> [!NOTE]
> An inode **does not store the filename**. Filenames are stored in directory data blocks, mapped to their inode numbers!

#### Inode Architecture Diagram:
\`\`\`text
[ Directory Entry: "app.py" ]  ──→ Inode #10520
[ Directory Entry: "main.py" ] ──→ Inode #10520
                                       ↓
                           ┌──────────────────────────┐
                           │       INODE #10520       │
                           │ Owner: john (1001)       │
                           │ Group: devs (1002)       │
                           │ Perms: -rw-r--r-- (0644) │
                           │ Size:  2048 bytes        │
                           │ Links: 2                 │
                           └──────────────────────────┘
                                       ↓
                             [ Disk Data Blocks ]
\`\`\`

#### Inspecting Inodes:
\`\`\`bash
# List file with inode number
ls -i app.py

# Comprehensive file and inode telemetry
stat app.py
\`\`\`

---

### 2.3 What is a hard link?
A hard link is another directory entry pointing to the **exact same inode** as the original file. Two filenames refer directly to the same underlying file data on disk.

#### Create a hard link:
\`\`\`bash
echo "Hello Linux" > original.txt
ln original.txt hardlink.txt
\`\`\`

**Verify:**
\`\`\`bash
ls -li original.txt hardlink.txt
\`\`\`

Example output:
\`\`\`text
10520 -rw-r--r-- 2 john john 12 Nov 7 original.txt
10520 -rw-r--r-- 2 john john 12 Nov 7 hardlink.txt
\`\`\`

**Key Observations:**
- Both files display the identical inode number (\`10520\`).
- Both files display a link count of \`2\`.
- If you edit \`original.txt\`, \`hardlink.txt\` shows the updated content immediately.
- If you delete \`original.txt\` (\`rm original.txt\`), the data **remains completely intact and accessible** via \`hardlink.txt\`! Deleting a file simply decrements the inode link count; the kernel only frees disk data blocks when link count reaches 0 and no processes hold open file descriptors!

---

### 2.4 Hard link limitations
1. **Cannot span across different filesystems or partitions:** Inodes are filesystem-specific. Trying to hard link across partitions fails with \`Invalid cross-device link\`.
2. **Cannot hard link directories:** Permitting hard links to directories could create infinite filesystem loops and break traversal tools.

---

### 2.5 What is a symbolic link (soft link)?
A symbolic link is an independent file whose data payload is the **textual pathname** of another file or directory (similar to a Windows shortcut or macOS alias).

#### Create a symbolic link:
\`\`\`bash
echo "Hello Linux" > original.txt
ln -s original.txt softlink.txt
\`\`\`

**Verify:**
\`\`\`bash
ls -li original.txt softlink.txt
\`\`\`
Example output:
\`\`\`text
10520 -rw-r--r-- 1 john john 12 Nov 7 original.txt
20455 lrwxrwxrwx 1 john john 12 Nov 7 softlink.txt -> original.txt
\`\`\`

**Key Observations:**
- \`softlink.txt\` has its own unique inode (\`20455\`).
- Its permissions display \`lrwxrwxrwx\` (symlink permissions are always 777; access checks are enforced on the target file).
- If \`original.txt\` is deleted, \`softlink.txt\` becomes a **dangling (broken) symlink**!

---

### 2.6 Hard link vs Symbolic link Comparison

| Feature | Hard Link | Symbolic Link |
| --- | --- | --- |
| Command | \`ln original link\` | \`ln -s target link\` |
| Inode Number | Same as target | Distinct new inode |
| Data Storage | Shares data blocks | Stores path string |
| Cross-Filesystem | ❌ No (same partition only) | ✅ Yes (any path) |
| Directory Linking | ❌ No | ✅ Yes |
| Delete Original | ✅ Link preserves data | ❌ Broken / Dangling link |
| Rename Original | ✅ Link still works | ❌ Broken link |
| Link Count | Increments target inode count | Increments symlink's own count |

---

### 2.7 Identifying and Inspecting Links
\`\`\`bash
# Identify symlinks via arrow notation
ls -l /usr/bin/python

# Print the target path stored in symlink
readlink /usr/bin/python

# Resolve canonical recursive target path
readlink -f /usr/bin/python

# View symlink metadata
stat /usr/bin/python

# Follow symlink and inspect destination target metadata
stat -L /usr/bin/python
\`\`\`

---

### 2.8 Real-World DevOps Deployment Architecture
In enterprise CI/CD workflows, zero-downtime deployments utilize symbolic links:
\`\`\`text
/opt/myapp/
    releases/
        v1/
        v2/
        v3/
    current -> releases/v2
\`\`\`

To deploy version 3 with zero downtime, atomically switch the \`current\` symlink:
\`\`\`bash
# Atomic symlink switch flag: -sfn (s: symlink, f: force overwrite, n: treat symlink as file)
sudo ln -sfn /opt/myapp/releases/v3 /opt/myapp/current
\`\`\`

#### Hands-On Deployment Lab:
\`\`\`bash
sudo mkdir -p /opt/demo-app/releases/{v1,v2}
echo "Version 1.0.0 Stable" | sudo tee /opt/demo-app/releases/v1/version.txt
echo "Version 2.0.0 Release" | sudo tee /opt/demo-app/releases/v2/version.txt

# Initial release point to v1
sudo ln -s /opt/demo-app/releases/v1 /opt/demo-app/current
cat /opt/demo-app/current/version.txt

# Hot upgrade switch to v2
sudo ln -sfn /opt/demo-app/releases/v2 /opt/demo-app/current
cat /opt/demo-app/current/version.txt
\`\`\``
      },
      {
        id: "l_2_3",
        moduleId: "m2",
        title: "Topic 3: File Attributes (chattr, lsattr & File Hardening)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Advanced filesystem security attributes: immutable bit (+i), append-only (+a), directory locking, lsattr auditing, and preventing accidental deletion or tampering by root.",
        content: `# Topic 3: File Attributes – chattr and lsattr
**Intermediate to Advanced · Security & Hardening Focus**

---

### 3.1 What are file attributes?
Linux files have standard ownership (UID/GID) and permissions (rwx). However, filesystems (such as ext4 and XFS) also support extended **filesystem attributes** that provide lower-level controls:
- Prevent accidental or malicious tampering of critical files.
- Restrict files to append-only mode (ideal for security audit logs).
- Protect files even from privileged processes running as \`root\`!

Two essential administration commands:
- \`chattr\`: Change file attributes.
- \`lsattr\`: List file attributes.

---

### 3.2 What is chattr?
\`chattr\` changes extended filesystem attributes.

**Syntax:**
\`\`\`bash
chattr [operator][attribute] filename
\`\`\`

#### Operators:
- \`+\`: Add an attribute.
- \`-\`: Remove an attribute.
- \`=\`: Set exact attributes, clearing all others.

---

### 3.3 What is lsattr?
\`lsattr\` lists extended filesystem attributes.

**Syntax:**
\`\`\`bash
lsattr filename
lsattr -R /path/to/directory  # Recursive
\`\`\`

Example output:
\`\`\`text
----i--------- important.txt
\`\`\`
The \`i\` flag indicates the **immutable** attribute is active.

---

### 3.4 The Immutable Attribute (\`+i\`)
The immutable attribute locks a file into a completely tamper-proof state:
- Cannot be modified or overwritten.
- Cannot be deleted (even with \`rm -rf\` by root!).
- Cannot be renamed.
- Cannot have hard links created to it.

\`\`\`bash
# Lock file
sudo chattr +i important.conf

# Test modifications (Fails with Operation not permitted)
echo "hacked=true" >> important.conf

# Test deletion (Fails with Operation not permitted)
sudo rm -f important.conf

# Test renaming (Fails with Operation not permitted)
sudo mv important.conf backup.conf

# Unlock file when legitimate maintenance is required
sudo chattr -i important.conf
\`\`\`

---

### 3.5 The Append-Only Attribute (\`+a\`)
The append-only attribute allows data to be added to the end of a file, but prohibits modifying or truncating existing content:
- Perfect for audit trails, security logs, and compliance records.
- Prevents attackers from erasing log entries to hide their tracks.

\`\`\`bash
# Set audit log to append-only
sudo chattr +a /var/log/audit.log

# Appending new entries succeeds
echo "User login at 10:00" >> /var/log/audit.log

# Overwriting/truncating fails (Operation not permitted)
echo "Wipe logs" > /var/log/audit.log

# Deleting fails (Operation not permitted)
sudo rm /var/log/audit.log

# Unlock
sudo chattr -a /var/log/audit.log
\`\`\`

---

### 3.6 Immutable (\`+i\`) vs Append-Only (\`+a\`)

| Feature | Immutable (\`+i\`) | Append-Only (\`+a\`) |
| --- | --- | --- |
| Read file | ✅ Yes | ✅ Yes |
| Modify existing contents | ❌ No | ❌ No |
| Append new contents | ❌ No | ✅ Yes |
| Delete file | ❌ No | ❌ No |
| Rename file | ❌ No | ❌ No |
| Remove attribute | \`sudo chattr -i\` | \`sudo chattr -a\` |

---

### 3.7 Applying Attributes to Directories
Applying \`+i\` to a directory prevents creating, deleting, or renaming any files inside it:
\`\`\`bash
sudo mkdir /opt/secure-vault
sudo chattr +i /opt/secure-vault

# Attempting to create a file inside fails
sudo touch /opt/secure-vault/test.txt  # Operation not permitted

# Remove directory lock
sudo chattr -i /opt/secure-vault
\`\`\`

---

### 3.8 Common Extended Attributes Reference

| Attribute | Meaning | Description |
| --- | --- | --- |
| \`i\` | Immutable | Complete write and deletion lock |
| \`a\` | Append-only | Append-only mode, no modification or deletion |
| \`A\` | No atime | Do not update access timestamps (performance boost for SSDs) |
| \`d\` | No dump | Exclude file from \`dump\` backup utility |
| \`S\` | Synchronous | Changes are immediately synced to disk synchronously |
| \`s\` | Secure deletion | Zeroes disk blocks upon deletion where supported |
| \`u\` | Undelete | Retains data blocks for undeletion where supported |

---

### 3.9 Practical Hands-On Security Lab
\`\`\`bash
mkdir ~/attribute-lab && cd ~/attribute-lab
touch important.conf application.log

# Check initial attributes
lsattr *

# Protect configuration
sudo chattr +i important.conf
lsattr important.conf

# Verify immutability
sudo rm important.conf

# Protect audit log
sudo chattr +a application.log
echo "Auth event 1" >> application.log
echo "Tamper attempt" > application.log  # Blocked!

# Cleanup
sudo chattr -i important.conf
sudo chattr -a application.log
rm important.conf application.log
\`\`\`

---

### 3.10 Real-World DevOps Incident Triage
- **Scenario: DNS configuration keeps getting overwritten.**
  Lock \`/etc/resolv.conf\` so misbehaving DHCP or NetworkManager daemons cannot overwrite your custom nameservers:
  \`\`\`bash
  sudo chattr +i /etc/resolv.conf
  \`\`\`
- **Scenario: "rm: cannot remove 'app.conf': Operation not permitted" even as root.**
  Check for extended attributes:
  \`\`\`bash
  lsattr app.conf
  \`\`\`
  If \`----i---------\` is present, remove with \`sudo chattr -i app.conf\`.`
      },
      {
        id: "l_2_4",
        moduleId: "m2",
        title: "Topic 4: Filesystem Hierarchy Standard (FHS & Multi-Disk Mounting)",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 4,
        description: "Exhaustive architectural breakdown of the Linux filesystem tree: root (/), /etc, /var, /proc, /sys, /dev, /usr, /opt, mount points, df -h, lsblk, and storage troubleshooting.",
        content: `# Topic 4: Linux Filesystem Hierarchy Standard (FHS)
**Core Linux Architecture · DevOps Essential**

---

### 4.1 What is a filesystem?
A filesystem is the method an operating system uses to organize, store, retrieve and manage data on storage devices.

| Filesystem | Common Usage | Key Characteristics |
| --- | --- | --- |
| \`ext4\` | General-purpose Linux | Default on Debian/Ubuntu, rock-solid stability |
| \`XFS\` | Enterprise servers & RHEL | Scalable high-performance 64-bit journaled filesystem |
| \`Btrfs\` | Modern distros & openSUSE | Copy-on-Write (CoW), integrated snapshots, subvolumes |
| \`ZFS\` | Storage appliances | Enterprise data integrity, RAID-Z, snapshots |
| \`tmpfs\` | RAM-backed storage | In-memory temporary filesystem (\`/run\`, \`/tmp\`) |
| \`FAT32\` | USB drives | High cross-OS compatibility, 4GB file size limit |
| \`NTFS\` | Windows storage | Windows NT filesystem supported via \`ntfs-3g\` |

---

### 4.2 What is the Filesystem Hierarchy Standard (FHS)?
FHS defines the standard directory structure and contents in Linux. Unlike Windows which uses drive letters (\`C:\`, \`D:\`), Linux organizes all devices and files into a single unified hierarchical tree starting at the root directory \`/\`.

\`\`\`text
/ (Root)
├── bin  → usr/bin (Essential commands)
├── boot (Kernel images, initrd, GRUB)
├── dev  (Hardware device nodes)
├── etc  (Host system configurations)
├── home (Regular user home directories)
├── lib  → usr/lib (Shared system libraries)
├── media (Removable media mount points)
├── mnt  (Temporary administrator mount points)
├── opt  (Self-contained 3rd party applications)
├── proc (Virtual kernel and process telemetry)
├── root (Root superuser home directory)
├── run  (Runtime volatile process state since boot)
├── sbin → usr/sbin (System administration commands)
├── srv  (Site-specific service data)
├── sys  (Virtual hardware and driver subsystems)
├── tmp  (Temporary scratch space)
├── usr  (User programs, libraries, shared data)
└── var  (Variable dynamic data, logs, databases)
\`\`\`

---

### 4.3 Detailed Directory Breakdown & DevOps Commands

#### 1. \`/\` – Root Directory
The top-level root of the entire operating system. Everything mounts below \`/\`.

#### 2. \`/etc\` – Host Configuration Files
Contains system and service configurations.
- \`/etc/passwd\`: User account definitions.
- \`/etc/shadow\`: Password hashes and aging policies.
- \`/etc/group\`: Group memberships.
- \`/etc/fstab\`: Automated filesystem mount table.
- \`/etc/ssh/sshd_config\`: SSH server security settings.
- \`/etc/hosts\`: Local hostname resolution.

#### 3. \`/var\` – Variable Data & Logs
Stores dynamic data that grows during server operation:
- \`/var/log\`: System and application logs (\`syslog\`, \`auth.log\`, \`nginx/\`).
- \`/var/lib\`: Persistent application state (Docker containers, databases).
- \`/var/spool\`: Queues (cron, mail, print).

**Disk Full Triage Command:**
\`\`\`bash
# Find 10 largest directories consuming storage in /var
sudo du -sh /var/* | sort -hr | head -n 10

# Find logs larger than 100MB
sudo find /var/log -type f -size +100M -exec ls -lh {} +
\`\`\`

#### 4. \`/proc\` – Process & Kernel Virtual Filesystem
Virtual filesystem in memory (0 disk bytes). Exposes live kernel parameters and active processes:
\`\`\`bash
cat /proc/cpuinfo        # CPU hardware details
cat /proc/meminfo        # Memory allocation & MemAvailable
cat /proc/uptime         # System uptime in seconds
ls -l /proc/1            # Inspect PID 1 (systemd)
cat /proc/$$/status      # Inspect your current shell process
\`\`\`

#### 5. \`/sys\` – Hardware Devices & Drivers Virtual Filesystem
Exposes kernel hardware abstractions and device buses:
\`\`\`bash
ls /sys/block            # Block storage devices recognized by kernel
ls /sys/class/net        # Active network interfaces
\`\`\`

#### 6. \`/dev\` – Device Files
Hardware devices represented as special files:
- \`/dev/null\`: The bit-bucket. Discards all input (\`cmd > /dev/null 2>&1\`).
- \`/dev/zero\`: Infinite stream of null bytes (\`head -c 100M /dev/zero > testfile\`).
- \`/dev/urandom\`: Cryptographically secure kernel random bytes.
- \`/dev/sda\`, \`/dev/nvme0n1\`: Block storage disks.

#### 7. \`/usr\` – User Utilities & Programs
Stores software packages installed by package managers (\`apt\`, \`yum\`):
- \`/usr/bin\`: Executables (\`python3\`, \`git\`, \`curl\`).
- \`/usr/lib\`: Shared object libraries (\`.so\` files).
- \`/usr/local\`: Custom programs installed from source.

#### 8. \`/boot\` – Bootloader & Kernel
- \`vmlinuz-*\`: Compressed Linux kernel binary.
- \`initrd.img-*\`: Initial RAM disk loaded into memory during boot.
- \`grub/\`: GRUB2 bootloader configuration.

#### 9. \`/tmp\` vs \`/var/tmp\`
- \`/tmp\`: Cleared automatically during system reboot or via systemd tmpfiles timer (RAM-backed tmpfs or disk).
- \`/var/tmp\`: Preserved across system reboots.

#### 10. \`/opt\` – Add-on Third-Party Software
Isolated enterprise software suites that keep binaries, libraries, and configs in a single prefix (e.g., \`/opt/google/chrome\`, \`/opt/gitlab\`, \`/opt/datadog-agent\`).

---

### 4.4 Multi-Disk Mounting Architecture
In Linux, physical or cloud disk partitions are attached to directory mount points:
\`\`\`text
Partition /dev/sda1 (50 GB)  ──→ Mounted on /
Partition /dev/sdb1 (500 GB) ──→ Mounted on /var
Partition /dev/sdc1 (2 TB)   ──→ Mounted on /mnt/data
\`\`\`

#### Essential Storage Inspection Commands:
\`\`\`bash
# Display disk space and human-readable usage for all filesystems
df -h

# Inspect block device tree and partition topology
lsblk

# Inspect filesystem types and UUIDs
lsblk -f

# Check persistent mount configuration
cat /etc/fstab
\`\`\`

---

### 4.5 DevOps Troubleshooting Quick-Reference

| Issue | Command | Root Cause |
| --- | --- | --- |
| Server running out of disk | \`df -h && sudo du -sh /var/log/*\` | Unrotated logs filling root partition |
| Cannot create files despite disk space | \`df -i\` | Inode exhaustion (too many tiny files) |
| SSH port failing | \`sudo sshd -t && cat /etc/ssh/sshd_config\` | Syntax error in SSH configuration |
| Hardware disk failure | \`dmesg \| grep -iE 'ata\|sd\|nvme\|error'\` | Disk I/O errors logged by kernel |
| Service state debugging | \`systemctl status <svc> && journalctl -u <svc> -e\` | Service crash or missing runtime sockets in \`/run\` |`
      }
    ]
  },
  {
    id: "m3",
    courseId: "c1",
    title: "3. File Permission Management",
    order: 3,
    lessons: [
      {
        id: "l_3_1",
        moduleId: "m3",
        title: "chmod",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 1,
        description: "Symbolic vs octal modes (4-2-1), read, write, execute on files vs directories.",
        content: `# Topic 1: chmod – Managing File Modes & Access Permissions
**25-minute core lesson · DevOps practical focus**

---

### 1.1 The Linux Discretionary Access Control (DAC) Model
Every file and directory in Linux has three distinct ownership entities:
1. **User (Owner - \`u\`):** The specific user account that owns the file.
2. **Group (\`g\`):** The group that owns the file. Any user in this group shares these permissions.
3. **Others (\`o\`):** All other users on the system who are neither the owner nor members of the owner group.

When a process attempts to access a file, the Linux kernel evaluates permissions in strict order:
\`\`\`text
Is process UID == File Owner?
  ├── YES → Apply User (Owner) Permissions ONLY (Evaluation stops)
  └── NO  → Is process GID in File Group?
              ├── YES → Apply Group Permissions ONLY (Evaluation stops)
              └── NO  → Apply Others Permissions
\`\`\`

---

### 1.2 Reading Permission Strings (\`ls -l\`)
Execute:
\`\`\`bash
ls -l /var/log/app.log
\`\`\`
Example output:
\`\`\`text
-rwxr-xr-- 1 deployer webdev 4096 Nov 7 10:00 app.log
\`\`\`

**Field Breakdown:**
\`\`\`text
 -   rwx   r-x   r--
 ▲   ───   ───   ───
 │    │     │     │
 │    │     │     └── Others permissions (read-only)
 │    │     └──────── Group permissions (read and execute)
 │    └────────────── Owner permissions (read, write, execute)
 └─────────────────── File Type Indicator (-: regular file, d: directory, l: symlink)
\`\`\`

---

### 1.3 Meaning of \`r\`, \`w\`, \`x\` on Files vs. Directories

> [!IMPORTANT]
> The permissions \`r\`, \`w\`, and \`x\` have fundamentally different meanings when applied to a file versus a directory:

| Permission | Meaning on Files | Meaning on Directories |
| --- | --- | --- |
| **Read (\`r\`)** | View or read the contents of the file (\`cat\`, \`less\`). | List the filenames inside the directory (\`ls\`). |
| **Write (\`w\`)** | Modify or overwrite the contents of the file. | Create, delete, or rename files inside the directory (regardless of file owner!). |
| **Execute (\`x\`)** | Run the file as an executable program or script. | Enter / traverse into the directory (\`cd\`) and access file metadata. |

*Crucial rule: If a user has Read on a directory but NOT Execute (\`r--\`), they can list filenames, but cannot \`cd\` into it, \`stat\` files, or read file contents!*

---

### 1.4 Octal (Numeric) Mode
Octal representation assigns numeric bit values to each permission:
- **Read (\`r\`):** \`4\` (binary \`100\`)
- **Write (\`w\`):** \`2\` (binary \`010\`)
- **Execute (\`x\`):** \`1\` (binary \`001\`)
- **No permission (\`-\`):** \`0\`

Summing values produces a 3-digit octal permission string (User, Group, Others):

| Octal Value | Binary | Permissions | Description |
| --- | --- | --- | --- |
| \`7\` | \`111\` | \`rwx\` | Read, write, and execute |
| \`6\` | \`110\` | \`rw-\` | Read and write (standard for non-executable files) |
| \`5\` | \`101\` | \`r-x\` | Read and execute (standard for programs and directories) |
| \`4\` | \`100\` | \`r--\` | Read only |
| \`0\` | \`000\` | \`---\` | No access whatsoever |

#### Common Enterprise Octal Modes:
- \`chmod 755 app.sh\`: Owner has full access (\`rwx\`); Group and Others can read and execute (\`r-x\`).
- \`chmod 644 config.yaml\`: Owner can read/write (\`rw-\`); Group and Others can read only (\`r--\`).
- \`chmod 600 id_ed25519\`: Owner can read/write (\`rw-\`); Group and Others have zero access (\`---\`). Essential for SSH private keys.
- \`chmod 700 ~/.ssh\`: Owner has full access (\`rwx\`); all others blocked.
- \`chmod -R 750 /opt/scripts\`: Owner full access, group read/exec, others denied.

---

### 1.5 Symbolic Mode
Symbolic mode modifies permissions using references (\`u\`, \`g\`, \`o\`, \`a\`), operators (\`+\`, \`-\`, \`=\`), and permission flags (\`r\`, \`w\`, \`x\`):

**Syntax:**
\`\`\`bash
chmod [who][operator][permissions] filename
\`\`\`

| Component | Symbols | Meaning |
| --- | --- | --- |
| **Who** | \`u\` | User (owner) |
| | \`g\` | Group |
| | \`o\` | Others |
| | \`a\` | All (\`u\` + \`g\` + \`o\`) |
| **Operator** | \`+\` | Add permission |
| | \`-\` | Remove permission |
| | \`=\` | Set exact permissions (clears unmentioned) |
| **Permission** | \`r\`, \`w\`, \`x\` | Read, write, execute |
| | \`X\` | Execute only if directory or already executable |

#### Symbolic Examples:
\`\`\`bash
# Grant execute to owner only
chmod u+x deploy.sh

# Remove write from group and others
chmod go-w application.conf

# Grant read/write to owner, read to group, revoke from others
chmod u=rw,g=r,o= secrets.env

# Add execute for everyone
chmod a+x run.sh
\`\`\`

---

### 1.6 Special Permissions: SUID, SGID, and Sticky Bit
Linux supports three special permission bits that precede standard 3-digit octal modes:

| Special Bit | Octal | Applies To | Behavior | Example |
| --- | --- | --- | --- | --- |
| **SUID** (Set UID) | \`4000\` | Executable files | Process runs with privileges of **file owner**, not invoking user. | \`/usr/bin/passwd\` (\`-rwsr-xr-x\`) |
| **SGID** (Set GID) | \`2000\` | Directories | New files created inside **inherit the group** of the parent directory. | \`/opt/shared_team\` (\`drwxrwsr-x\`) |
| **Sticky Bit** | \`1000\` | Directories | Only file owner or root can delete/rename files inside. | \`/tmp\` (\`drwxrwxrwt\`) |

\`\`\`bash
# Set SGID on collaborative directory
chmod 2775 /opt/dev_team
chmod g+s /opt/dev_team

# Set Sticky Bit on shared scratch directory
chmod 1777 /opt/shared_scratch
chmod +t /opt/shared_scratch
\`\`\``
      },
      {
        id: "l_3_2",
        moduleId: "m3",
        title: "chown",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 2,
        description: "Changing user ownership, recursive ownership (-R), and transferring system assets.",
        content: `# Topic 2: chown – Changing User and Group Ownership
**20-minute core lesson · DevOps practical focus**

---

### 2.1 The Purpose of chown
\`chown\` (**Change Owner**) transfers user and group ownership of files, symlinks, and directory trees.

In production environments, ownership management is vital when:
- Deploying web applications (transferring files to \`www-data\` or \`nginx\`).
- Running systemd services under dedicated unprivileged service accounts.
- Restoring backups where UID/GID mappings changed.

---

### 2.2 Syntax and Variations

\`\`\`bash
# Change owner only
sudo chown deployer app.py

# Change owner and group simultaneously
sudo chown deployer:webdev app.py
sudo chown deployer.webdev app.py  # Alternative legacy dot syntax

# Change group only (leaving user owner unchanged)
sudo chown :webdev app.py

# Recursive ownership transfer
sudo chown -R www-data:www-data /var/www/html

# Preserve symlink target (change ownership of the symlink itself)
sudo chown -h deployer:webdev /opt/app/current
\`\`\`

---

### 2.3 chown Options Reference

| Option | Description |
| --- | --- |
| \`-R\` | Recursive: apply ownership change to all files and subdirectories. |
| \`-h\` | Affect symbolic link itself rather than the referenced target. |
| \`-v\` | Verbose: output diagnostic messages for every file processed. |
| \`-c\` | Changed: report only when a change is actually made. |
| \`--reference=ref_file\` | Copy ownership from \`ref_file\` to target files. |

**Example:**
\`\`\`bash
# Copy ownership from production.conf to staging.conf
sudo chown --reference=production.conf staging.conf
\`\`\``
      },
      {
        id: "l_3_3",
        moduleId: "m3",
        title: "chgrp",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 3,
        description: "Changing group ownership of files and directories without altering user owner.",
        content: `# Topic 3: chgrp – Changing Group Ownership
**20-minute core lesson · DevOps practical focus**

---

### 3.1 The Role of chgrp
\`chgrp\` (**Change Group**) modifies the group ownership of files or directories without altering the user owner.

While \`chown :group\` accomplishes the same task, \`chgrp\` has a key privilege difference:
- **Non-root users** can execute \`chgrp\` to change a file's group to any group they are currently an active member of!
- \`chown\` (changing user owner) strictly requires \`root\` / superuser privileges on Linux.

---

### 3.2 Syntax and Practical Commands

\`\`\`bash
# Change group of a single file
chgrp developers project.py

# Change group recursively
sudo chgrp -R docker /opt/docker_shared

# Verbose reporting of changes
sudo chgrp -c -R analysts /var/data/reports
\`\`\`

---

### 3.3 Collaborative Directory Setup Pattern
A common DevOps architectural pattern is setting up a shared group workspace:
\`\`\`bash
# 1. Create directory
sudo mkdir -p /srv/collab

# 2. Assign group ownership
sudo chgrp engineering /srv/collab

# 3. Grant full access to owner and group, deny others
sudo chmod 770 /srv/collab

# 4. Enable SGID so all new files automatically belong to group "engineering"
sudo chmod g+s /srv/collab

# 5. Verify configuration
ls -ld /srv/collab
# Expected output: drwxrws--- 2 root engineering 4096 /srv/collab
\`\`\``
      },
      {
        id: "l_3_4",
        moduleId: "m3",
        title: "umask",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Default file creation masks, calculating effective permissions for new files and directories.",
        content: `# Topic 4: umask – Default File Creation Masks
**25-minute core lesson · DevOps practical focus**

---

### 4.1 What is umask?
\`umask\` (**User Mask**) is a system setting that determines the default permissions assigned to newly created files and directories.

When a program creates a file, it specifies maximum base permissions:
- **Base Directory Permissions:** \`777\` (\`rwxrwxrwx\`)
- **Base File Permissions:** \`666\` (\`rw-rw-rw-\`) *(Linux never assigns execute \`x\` to new regular files by default for security)*

The \`umask\` value **removes** (masks out) bits from the base permissions:
\`\`\`text
Effective Directory Permissions = 777 - umask
Effective File Permissions      = 666 - (umask with execute bits ignored)
\`\`\`

---

### 4.2 Calculating Effective Permissions

| umask | New Directory Permissions (Base 777) | New File Permissions (Base 666) | Security Posture |
| --- | --- | --- | --- |
| \`022\` | \`755\` (\`rwxr-xr-x\`) | \`644\` (\`rw-r--r--\`) | Standard default (publicly readable) |
| \`027\` | \`750\` (\`rwxr-x---\`) | \`640\` (\`rw-r-----\`) | Hardened enterprise (others blocked) |
| \`077\` | \`700\` (\`rwx------\`) | \`600\` (\`rw-------\`) | Strict isolation (owner only) |
| \`002\` | \`775\` (\`rwxrwxr-x\`) | \`664\` (\`rw-rw-r--\`) | Collaborative group workspace |

#### Step-by-Step Calculation Example with umask 027:
\`\`\`text
For Directories:
    7 7 7  (rwxrwxrwx)
  - 0 2 7  (----w-rwx)
  ────────
    7 5 0  (rwxr-x---)

For Regular Files:
    6 6 6  (rw-rw-rw-)
  - 0 2 7  (----w-rw-)
  ────────
    6 4 0  (rw-r-----)
\`\`\`

---

### 4.3 Inspecting and Setting umask

\`\`\`bash
# View current octal umask
umask

# View current symbolic umask
umask -S
# Example: u=rwx,g=rx,o=rx

# Change umask for current shell session
umask 027
\`\`\`

#### Making umask Persistent:
- **Per User:** Add \`umask 027\` to \`~/.bashrc\` or \`~/.profile\`.
- **System-wide:** Configure in \`/etc/profile\`, \`/etc/login.defs\`, or \`/etc/profile.d/custom-umask.sh\`.`
      },
      {
        id: "l_3_5",
        moduleId: "m3",
        title: "ACLs (Access Control Lists)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "POSIX ACLs: getfacl, setfacl, granting granular permissions to specific users/groups, and default inheritance.",
        content: `# Topic 5: POSIX Access Control Lists (ACLs)
**30-minute core lesson · Advanced Security Focus**

---

### 5.1 Why Traditional Permissions Are Not Enough
Standard Linux DAC allows only **one owner user** and **one owner group**.

**Real-world problem:**
Suppose you have a file: \`/var/data/finance.xlsx\` owned by \`accounting:finance\`.
You need to give:
- User \`auditor1\` read-only access.
- User \`contractor\` read-write access.
- Group \`analysts\` read-only access.
- All other users zero access.

With traditional permissions, this is impossible without creating complex overlapping groups.
**Solution:** **POSIX Access Control Lists (ACLs)** allow assigning granular permissions to arbitrary multiple users and groups.

---

### 5.2 Checking and Reading ACLs (\`getfacl\`)
Execute:
\`\`\`bash
getfacl /var/data/finance.xlsx
\`\`\`
Example output:
\`\`\`text
# file: var/data/finance.xlsx
# owner: alice
# group: finance
user::rw-
user:auditor1:r--
user:contractor:rw-
group::r--
group:analysts:r--
mask::rw-
other::---
\`\`\`

> [!NOTE]
> When a file has extended ACLs, \`ls -l\` shows a plus sign (\`+\`) at the end of the permission string:
> \`-rw-rw----+ 1 alice finance 8192 Nov 7 11:00 finance.xlsx\`

---

### 5.3 Modifying ACLs (\`setfacl\`)

**Syntax:**
\`\`\`bash
setfacl [options] [acl_spec] filename
\`\`\`

#### Essential setfacl Commands:
\`\`\`bash
# Grant specific user read and write access
setfacl -m u:contractor:rw /var/data/finance.xlsx

# Grant specific group read-only access
setfacl -m g:analysts:r /var/data/finance.xlsx

# Remove a specific user's ACL entry
setfacl -x u:contractor /var/data/finance.xlsx

# Remove ALL extended ACLs from a file
setfacl -b /var/data/finance.xlsx
\`\`\`

---

### 5.4 The ACL Mask (\`mask::\`)
The **mask** defines the maximum permissible permissions for all named users, named groups, and the owner group:
- Even if \`user:contractor:rwx\` is set, if \`mask::r--\`, contractor's effective permission is reduced to **read only**!
- \`getfacl\` will report: \`user:contractor:rwx #effective:r--\`.

\`\`\`bash
# Set mask to read-only
setfacl -m m::r finance.xlsx
\`\`\`

---

### 5.5 Default ACLs on Directories (Inheritance)
Standard permissions are not automatically inherited by new child files.
**Default ACLs** on directories ensure every new file or subdirectory created automatically inherits predefined permissions:

\`\`\`bash
# Set default ACL: all new files give user 'deployer' read-write access
setfacl -d -m u:deployer:rw /srv/projects

# Set default ACL for group 'devs'
setfacl -d -m g:devs:rx /srv/projects

# Verify default entries (prefixed with default:)
getfacl /srv/projects
\`\`\``
      }
    ]
  },
  {
    id: "m4",
    courseId: "c1",
    title: "4. Process Management",
    order: 4,
    lessons: [
      {
        id: "l_4_1",
        moduleId: "m4",
        title: "ps, top, htop",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Process inspection: ps aux, ps -ef --forest, interactive resource monitoring with top and htop.",
        content: `### Process Inspection: ps, top, htop

#### Key Topics Covered:
- Process states: \`R\` (Running), \`S\` (Interruptible Sleep), \`D\` (Uninterruptible Sleep/Disk IO), \`Z\` (Zombie), \`T\` (Stopped)
- Snapshot queries: \`ps aux\` (BSD style) and \`ps -ef --forest\` (hierarchy tree)
- Real-time profiling with \`top\`: load average, tasks, CPU breakdown (\`%us\`, \`%sy\`, \`%wa\`), memory
- Enhanced interactive monitoring with \`htop\`: per-core meters, interactive kill, search, tree view

\`\`\`bash
# View process hierarchy tree
ps -ef --forest | head -n 30

# Find PID of specific application
pgrep -fl nginx

# Profile system in real-time
top
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_4_2",
        moduleId: "m4",
        title: "kill, killall",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Sending signals to processes: SIGTERM (15), SIGKILL (9), SIGHUP (1), pkill, and killall by name.",
        content: `### Sending Process Signals: kill, killall, pkill

#### Key Topics Covered:
- Signal mechanisms:
  - \`SIGTERM (15)\`: default graceful termination request
  - \`SIGKILL (9)\`: immediate kernel termination (cannot be caught or ignored)
  - \`SIGHUP (1)\`: hangup / reload daemon configuration
- Terminating by PID: \`kill -15 <PID>\` or \`kill -9 <PID>\`
- Terminating by name: \`killall <process_name>\`
- Pattern-based signal delivery: \`pkill -f <pattern>\`

\`\`\`bash
# Graceful termination
kill -15 1420

# Forceful abort
kill -9 1420

# Terminate all processes owned by specific user
sudo killall -u baduser
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_4_3",
        moduleId: "m4",
        title: "bg, fg, jobs",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Terminal job control: suspending processes (Ctrl+Z), backgrounding (bg, &), foregrounding (fg), nohup, and disown.",
        content: `### Job Control: bg, fg, jobs, nohup

#### Key Topics Covered:
- Starting jobs in background using trailing \`&\`
- Suspending active foreground tasks with \`Ctrl+Z\`
- Resuming suspended tasks in background: \`bg %<job_id>\`
- Bringing background task back to foreground: \`fg %<job_id>\`
- Listing active terminal jobs: \`jobs -l\`
- Immunizing processes from SIGHUP on terminal disconnect: \`nohup\` and \`disown\`

\`\`\`bash
# Start background task
python3 -m http.server 8080 &

# List terminal jobs
jobs -l

# Immunize from terminal exit
nohup /opt/scripts/long_task.sh > /tmp/task.log 2>&1 &
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_4_4",
        moduleId: "m4",
        title: "Nice & renice",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "CPU scheduling priority: nice scale (-20 to +19), starting processes with nice, and adjusting live PID with renice.",
        content: `### Process Scheduling Priority: Nice & Renice

#### Key Topics Covered:
- Niceness scale: \`-20\` (highest CPU priority) to \`+19\` (lowest / background priority)
- Default niceness: \`0\`
- Launching with custom priority: \`nice -n <val> <command>\`
- Modifying priority of live running process: \`renice -n <val> -p <PID>\`
- Privilege rule: normal users can only lower priority (increase nice number); only root can set negative nice

\`\`\`bash
# Run backup script with low priority to prevent slowing database
nice -n 15 /opt/scripts/backup.sh &

# Boost priority of critical service PID
sudo renice -n -5 -p 1892
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_4_5",
        moduleId: "m4",
        title: "Systemd services",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "Systemd as PID 1: unit lifecycle, supervising background daemons, target states, and journal integration.",
        content: `### Systemd Process & Service Architecture

#### Key Topics Covered:
- Role of systemd as init PID 1
- Unit types: \`.service\`, \`.socket\`, \`.target\`, \`.timer\`
- Process supervision, auto-restarts, cgroups resource accounting
- System target levels: \`multi-user.target\`, \`graphical.target\`, \`rescue.target\`

\`\`\`bash
# Check PID 1 status
ps -p 1 -o comm=

# Inspect active systemd units
systemctl list-units --type=service --state=running
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m5",
    courseId: "c1",
    title: "5. Package Management",
    order: 5,
    lessons: [
      {
        id: "l_5_1",
        moduleId: "m5",
        title: "Debian-based: apt, dpkg",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Debian/Ubuntu packages: apt update, apt upgrade, apt install, dpkg -i, dpkg -l, querying package file ownership.",
        content: `### Debian Package Management: apt & dpkg

#### Key Topics Covered:
- Repositories: \`/etc/apt/sources.list\` and \`/etc/apt/sources.list.d/*.list\`
- Updating index vs upgrading binaries: \`apt update\` vs \`apt upgrade -y\`
- Package installation, removal, and purging: \`apt install\`, \`apt remove\`, \`apt purge\`
- Low-level package operations with \`dpkg\`:
  - \`dpkg -i <file.deb>\`: install local package
  - \`dpkg -l\`: list installed packages
  - \`dpkg -L <package>\`: list all files installed by a package
  - \`dpkg -S /path/to/file\`: find which package owns a specific file

\`\`\`bash
# Update repository index
sudo apt update

# Install utilities
sudo apt install -y nginx curl jq htop

# Query which package installed a binary
dpkg -S /usr/sbin/nginx
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_5_2",
        moduleId: "m5",
        title: "RedHat-based: yum, dnf, rpm",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "RHEL/CentOS/Fedora: dnf, yum, rpm -ivh, rpm -qa, rpm -qf, repository files in /etc/yum.repos.d/.",
        content: `### RedHat Package Management: yum, dnf, rpm

#### Key Topics Covered:
- Repository configuration in \`/etc/yum.repos.d/*.repo\`
- Modern DNF package manager: \`dnf install\`, \`dnf check-update\`, \`dnf remove\`
- Legacy YUM compatibility
- Low-level queries with \`rpm\`:
  - \`rpm -qa\`: query all installed packages
  - \`rpm -ql <pkg>\`: query file list of package
  - \`rpm -qf /path/to/binary\`: query which package provides file

\`\`\`bash
# Install package with DNF
sudo dnf install -y nginx

# Query RPM database
rpm -qa | grep nginx
rpm -ql nginx
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_5_3",
        moduleId: "m5",
        title: "Language package installers: pip, npm, gem",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Application package managers: python virtualenvs with pip, node npm/yarn modules, ruby gems, and production isolation.",
        content: `### Language Package Installers: pip, npm, gem

#### Key Topics Covered:
- Python package management: \`pip\`, virtual environments (\`python3 -m venv\`), \`requirements.txt\`
- Best practice: avoiding global pip installations on production OS
- Node.js ecosystem: \`npm\`, \`package.json\`, global vs local modules
- Ruby gems: \`gem install\`, Bundler (\`Gemfile\`)
- Dependency auditing and vulnerability scanning

\`\`\`bash
# Create isolated Python virtual environment
python3 -m venv /opt/app/venv
/opt/app/venv/bin/pip install --upgrade pip requests

# Audit Node.js dependencies
npm audit
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m6",
    courseId: "c1",
    title: "6. Disk & Storage Management",
    order: 6,
    lessons: [
      {
        id: "l_6_1",
        moduleId: "m6",
        title: "Partitions (fdisk, parted)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "MBR vs GPT partition tables, disk inspection, creating partitions with fdisk and parted.",
        content: `### Disk Partitioning: fdisk & parted

#### Key Topics Covered:
- Partition table formats: MBR (max 2TB, 4 primary) vs GPT (large drives, 128 partitions)
- Interactive partitioning using \`fdisk /dev/sdb\`
- Non-interactive scriptable partitioning with \`parted\`
- Informing kernel of partition table updates with \`partprobe\`

\`\`\`bash
# Inspect existing block devices
lsblk
sudo fdisk -l /dev/sdb

# Create GPT label and partition using parted
sudo parted /dev/sdb mklabel gpt
sudo parted -a optimal /dev/sdb mkpart primary 0% 100%
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_6_2",
        moduleId: "m6",
        title: "File systems (ext4, xfs)",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Formatting partitions: mkfs.ext4, mkfs.xfs, journal features, and filesystem tuning.",
        content: `### File Systems: ext4 & xfs

#### Key Topics Covered:
- Journaling file systems and crash recovery
- Creating ext4 filesystems: \`mkfs.ext4 /dev/sdb1\`
- Creating enterprise XFS filesystems: \`mkfs.xfs /dev/sdb1\`
- Tuning and inspection: \`tune2fs\` (ext4) and \`xfs_info\` (XFS)

\`\`\`bash
# Format with ext4
sudo mkfs.ext4 /dev/sdb1

# Format with XFS
sudo mkfs.xfs /dev/sdb1
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_6_3",
        moduleId: "m6",
        title: "Mounting & unmounting",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Temporary mounting with mount/umount, persistent mounting in /etc/fstab, UUID identification, mount options.",
        content: `### Mounting & Unmounting Filesystems

#### Key Topics Covered:
- Temporary mount: \`mount /dev/sdb1 /mnt\`
- Unmounting: \`umount /mnt\`
- Resolving device busy errors using \`lsof\` and \`fuser -m /mnt\`
- Persistent mount via \`/etc/fstab\` using filesystem UUID (\`blkid\`)
- Mount options: \`defaults\`, \`noatime\` (performance), \`ro\` (read-only)

\`\`\`bash
# Find UUID
UUID=$(sudo blkid -s UUID -o value /dev/sdb1)

# Append persistent entry to /etc/fstab
echo "UUID=$UUID /data xfs defaults,noatime 0 2" | sudo tee -a /etc/fstab

# Test mount without rebooting
sudo mount -a
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_6_4",
        moduleId: "m6",
        title: "LVM (Logical Volume Manager)",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 4,
        description: "LVM architecture: Physical Volumes (pvcreate), Volume Groups (vgcreate), Logical Volumes (lvcreate), and online resizing.",
        content: `### LVM (Logical Volume Management) Architecture

#### Key Topics Covered:
- LVM abstraction layers:
  1. **PV (Physical Volume)**: \`pvcreate /dev/sdb1\`
  2. **VG (Volume Group)**: \`vgcreate vg_data /dev/sdb1\`
  3. **LV (Logical Volume)**: \`lvcreate -L 20G -n lv_app vg_data\`
- Online zero-downtime filesystem extension:
  - Extend LV: \`lvextend -L +10G /dev/vg_data/lv_app\`
  - Expand filesystem: \`resize2fs\` (ext4) or \`xfs_growfs\` (xfs)

\`\`\`bash
# 1. Create Physical Volume
sudo pvcreate /dev/sdb1

# 2. Create Volume Group
sudo vgcreate vg_storage /dev/sdb1

# 3. Create Logical Volume
sudo lvcreate -L 10G -n lv_data vg_storage

# 4. Extend volume online
sudo lvextend -L +5G /dev/vg_storage/lv_data
sudo resize2fs /dev/vg_storage/lv_data
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_6_5",
        moduleId: "m6",
        title: "RAID levels",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "RAID 0, 1, 5, 6, 10: striping, mirroring, parity, fault tolerance, and software RAID with mdadm.",
        content: `### Software & Hardware RAID Levels

#### Key Topics Covered:
- RAID 0 (Striping): high performance, zero fault tolerance
- RAID 1 (Mirroring): 100% redundancy, 50% capacity
- RAID 5 (Distributed Parity): tolerates 1 drive failure, min 3 drives
- RAID 6 (Dual Parity): tolerates 2 drive failures, min 4 drives
- RAID 10 (1+0 Striped Mirrors): combines performance and redundancy
- Software RAID inspection with \`cat /proc/mdstat\` and \`mdadm\`

\`\`\`bash
# Inspect active Linux software RAID arrays
cat /proc/mdstat
sudo mdadm --detail /dev/md0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_6_6",
        moduleId: "m6",
        title: "Storage monitoring (df, du, lsblk)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 6,
        description: "Disk usage inspection: lsblk -f block hierarchy, df -h filesystem capacity, and du -sh directory consumption.",
        content: `### Storage Monitoring: df, du, lsblk

#### Key Topics Covered:
- \`lsblk -f\`: block device tree, filesystem type, UUID, and mount points
- \`df -hT\`: human-readable filesystem usage and capacity
- \`df -i\`: inode utilization (diagnosing full inode errors)
- \`du -sh /*\`: directory disk consumption analysis
- Sorting top disk space consumers: \`du -sh * | sort -hr | head -n 10\`

\`\`\`bash
# Check filesystem utilization
df -hT

# Check inode usage
df -i

# Find top space consumers in /var/log
sudo du -sh /var/log/* | sort -hr | head -n 5
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m7",
    courseId: "c1",
    title: "7. Network Management",
    order: 7,
    lessons: [
      {
        id: "l_7_1",
        moduleId: "m7",
        title: "IP configuration",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 1,
        description: "Static vs DHCP IP addressing, subnetting, CIDR notation, and network interface states.",
        content: `### IP Configuration & Subnetting

#### Key Topics Covered:
- IPv4 address classes and CIDR prefixes (\`/24\`, \`/16\`, \`/8\`)
- Subnet mask, broadcast address, and network address calculations
- Dynamic DHCP addressing vs static IP assignment
- Interface operational states: UP, DOWN, LOOPBACK

\`\`\`bash
# Show interface addresses
ip addr show dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_2",
        moduleId: "m7",
        title: "ifconfig / ip command",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "iproute2 suite: ip addr, ip link, ip route vs legacy ifconfig, assigning temporary addresses.",
        content: `### ifconfig vs ip command (iproute2)

#### Key Topics Covered:
- Legacy \`net-tools\` (\`ifconfig\`, \`route\`, \`netstat\`) vs modern \`iproute2\` (\`ip\`, \`ss\`)
- Viewing interfaces: \`ip addr show\` and \`ip -br link\`
- Adding temporary IP: \`sudo ip addr add 192.168.1.150/24 dev eth0\`
- Enabling/disabling link: \`sudo ip link set eth0 up\` / \`down\`

\`\`\`bash
# Modern brief link status
ip -br link
ip -br addr

# Temporary IP address assignment
sudo ip addr add 10.0.0.50/24 dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_3",
        moduleId: "m7",
        title: "netplan, NetworkManager",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 3,
        description: "Modern network configuration: Ubuntu Netplan YAML in /etc/netplan/, nmcli, and systemd-networkd.",
        content: `### netplan & NetworkManager

#### Key Topics Covered:
- Netplan configuration files in \`/etc/netplan/*.yaml\`
- YAML indentation rules and key directives (version, renderer, ethernets, addresses, routes, nameservers)
- Safe testing with \`sudo netplan try\` (auto-reverts on timeout)
- Applying settings: \`sudo netplan apply\`
- NetworkManager CLI commands: \`nmcli connection show\`, \`nmcli device status\`

\`\`\`yaml
# /etc/netplan/01-netcfg.yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    eth0:
      dhcp4: no
      addresses: [192.168.1.100/24]
      routes:
        - to: default
          via: 192.168.1.1
      nameservers:
        addresses: [8.8.8.8, 1.1.1.1]
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_4",
        moduleId: "m7",
        title: "DNS configs (/etc/resolv.conf)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Domain name resolution: /etc/resolv.conf, nameserver definitions, search domains, and systemd-resolved.",
        content: `### DNS Configuration: /etc/resolv.conf

#### Key Topics Covered:
- Resolv.conf directives: \`nameserver\`, \`search\`, \`options\`
- Static local overrides in \`/etc/hosts\`
- The role of \`systemd-resolved\` and its stub resolver (\`127.0.0.53\`)
- Querying and troubleshooting DNS resolvers with \`resolvectl status\`

\`\`\`bash
# Inspect DNS resolver configuration
cat /etc/resolv.conf

# Check systemd-resolved status
resolvectl status
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_5",
        moduleId: "m7",
        title: "Routing table",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 5,
        description: "Default gateway, static routes with ip route add/del, inspecting routing decisions.",
        content: `### Linux Routing Table

#### Key Topics Covered:
- Inspecting active routes: \`ip route show\`
- The default gateway: \`default via <gateway_ip> dev <interface>\`
- Adding a static route for a private network: \`sudo ip route add 10.10.0.0/16 via 192.168.1.1\`
- Deleting routes: \`sudo ip route del 10.10.0.0/16\`

\`\`\`bash
# Show routing table
ip route show

# Add static route for remote subnet
sudo ip route add 172.16.0.0/12 via 192.168.1.254 dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_6",
        moduleId: "m7",
        title: "Firewall (UFW, firewalld, iptables)",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 6,
        description: "Firewall rule management: UFW on Ubuntu, firewalld on RHEL, and underlying iptables/nftables packet filtering.",
        content: `### Firewall Management: UFW, firewalld, iptables

#### Key Topics Covered:
- UFW (Uncomplicated Firewall on Ubuntu/Debian):
  - Setting default policies: \`ufw default deny incoming\`, \`ufw default allow outgoing\`
  - Allowing ports: \`ufw allow 22/tcp\`, \`ufw allow 80/tcp\`, \`ufw allow 443/tcp\`
  - Enabling firewall: \`ufw enable\`
  - Viewing status with rules numbered: \`ufw status numbered\`
- firewalld (RHEL/CentOS): zones, permanent rules, \`firewall-cmd --reload\`
- Low-level packet filter: \`iptables -L -n -v\` and \`nft list ruleset\`

\`\`\`bash
# Configure standard web server firewall with UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw enable
sudo ufw status verbose
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_7_7",
        moduleId: "m7",
        title: "Checking connectivity (ping, traceroute, dig)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 7,
        description: "Network troubleshooting: ICMP ping, path tracing with traceroute/tracepath, DNS queries with dig and nslookup, ss socket inspection.",
        content: `### Network Diagnostics: ping, traceroute, dig, ss

#### Key Topics Covered:
- Testing ICMP reachability and round-trip latency with \`ping -c 4 <host>\`
- Tracing network hops through routers: \`traceroute <host>\` or \`tracepath\`
- Querying DNS records and resolution times with \`dig +short <domain>\`
- Inspecting active listening TCP and UDP sockets with \`ss -tulpn\`

\`\`\`bash
# Test reachability
ping -c 4 8.8.8.8

# Query DNS
dig +short api.github.com

# Inspect listening services
sudo ss -tulpn
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m8",
    courseId: "c1",
    title: "8. Service Management",
    order: 8,
    lessons: [
      {
        id: "l_8_1",
        moduleId: "m8",
        title: "systemctl start/stop/enable/disable",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 1,
        description: "Service state control: systemctl start, stop, restart, reload, enable, disable, status, and is-active.",
        content: `### Service Lifecycle: systemctl start/stop/enable/disable

#### Key Topics Covered:
- Runtime service operations: \`start\`, \`stop\`, \`restart\`, \`reload\`
- Difference between \`restart\` (kills process) and \`reload\` (re-reads configuration without dropping active connections)
- Boot enablement: \`enable\` (creates target symlink) and \`disable\` (removes symlink)
- Checking operational status: \`systemctl status <service>\` and \`systemctl is-active <service>\`

\`\`\`bash
# Start and enable service to launch on boot
sudo systemctl start nginx
sudo systemctl enable nginx

# Graceful configuration reload
sudo systemctl reload nginx

# Check status
systemctl status nginx
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_8_2",
        moduleId: "m8",
        title: "Daemons",
        type: "video",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Background daemons in Linux: execution detached from controlling terminals, standard daemon conventions.",
        content: `### Linux Daemons Architecture

#### Key Topics Covered:
- What defines a daemon: double-forking, closing standard file descriptors (stdin/stdout/stderr), detaching from terminal session
- Standard Linux system daemons: \`sshd\`, \`cron\`, \`systemd-journald\`
- Runtime PID files in \`/run\` or \`/var/run\`
- Signal handling for daemons (e.g., SIGHUP to trigger reload)

\`\`\`bash
# List running daemons
ps -ef | grep 'd$'
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_8_3",
        moduleId: "m8",
        title: "Service logs",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Inspecting service output: journalctl -u servicename, live streaming logs (-f), filtering by boot.",
        content: `### Service Logs via journalctl

#### Key Topics Covered:
- Querying unit logs: \`journalctl -u <servicename>\`
- Live streaming logs in real time: \`journalctl -u <servicename> -f\`
- Restricting to current boot: \`journalctl -u <servicename> -b\`
- Limiting output lines: \`journalctl -u <servicename> -n 50 --no-pager\`

\`\`\`bash
# Stream web service logs live
journalctl -u nginx.service -f

# View recent service errors
journalctl -u nginx.service -p err -n 20
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_8_4",
        moduleId: "m8",
        title: "Running services at boot",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Boot targets and dependencies: multi-user.target, graphical.target, wants/requires symlinks.",
        content: `### Running Services at Boot & Systemd Targets

#### Key Topics Covered:
- Systemd targets as synchronization points: \`multi-user.target\` (headless server), \`graphical.target\` (desktop)
- How \`systemctl enable\` creates symlinks in \`/etc/systemd/system/*.wants/\`
- Checking all enabled boot services: \`systemctl list-unit-files --state=enabled\`

\`\`\`bash
# Check default boot target
systemctl get-default

# List services configured to start at boot
systemctl list-unit-files --type=service --state=enabled
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_8_5",
        moduleId: "m8",
        title: "Creating custom services",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 5,
        description: "Authoring custom systemd unit files: [Unit], [Service], [Install], restart policies, environment files, daemon-reload.",
        content: `### Creating Custom Systemd Service Units

#### Key Topics Covered:
- Authoring unit file in \`/etc/systemd/system/<app>.service\`
- Key sections:
  - \`[Unit]\`: \`Description\`, \`After=network.target\`
  - \`[Service]\`: \`Type=simple\`, \`User=\`, \`WorkingDirectory=\`, \`ExecStart=\`, \`Restart=always\`
  - \`[Install]\`: \`WantedBy=multi-user.target\`
- Reloading unit manager definitions: \`sudo systemctl daemon-reload\`

\`\`\`ini
# /etc/systemd/system/myapp.service
[Unit]
Description=My Custom Node Application
After=network.target

[Service]
Type=simple
User=deployer
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/node /opt/myapp/server.js
Restart=always
RestartSec=5s
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
\`\`\`

\`\`\`bash
# Reload and start custom service
sudo systemctl daemon-reload
sudo systemctl enable --now myapp.service
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m9",
    courseId: "c1",
    title: "9. Log Management",
    order: 9,
    lessons: [
      {
        id: "l_9_1",
        moduleId: "m9",
        title: "/var/log structure",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 1,
        description: "Key Linux log files: /var/log/syslog, /var/log/messages, /var/log/auth.log, application logs, security audits.",
        content: `### /var/log Directory Structure

#### Key Topics Covered:
- \`/var/log/syslog\` (Debian/Ubuntu) and \`/var/log/messages\` (RHEL): general system events
- \`/var/log/auth.log\` (Debian/Ubuntu) and \`/var/log/secure\` (RHEL): authentication and sudo events
- \`/var/log/dmesg\`: kernel boot messages
- \`/var/log/wtmp\` and \`/var/log/btmp\`: successful and failed login tracking (\`last\` and \`lastb\`)

\`\`\`bash
# Inspect authentication logs for failed sudo attempts
sudo tail -n 25 /var/log/auth.log

# View last logins
last -n 10
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_9_2",
        moduleId: "m9",
        title: "systemd-journald",
        type: "video",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Binary logging daemon: memory buffers, persistent storage in /var/log/journal, log integrity.",
        content: `### systemd-journald Logging Architecture

#### Key Topics Covered:
- Why binary logging: indexing, metadata preservation, tamper resistance, structured key-value fields
- Volatile memory logging in \`/run/log/journal\` vs persistent logging in \`/var/log/journal\`
- Configuring storage limits and retention in \`/etc/systemd/journald.conf\`
- Checking journal disk usage: \`journalctl --disk-usage\`
- Vacuuming old logs: \`journalctl --vacuum-time=7d\` or \`--vacuum-size=500M\`

\`\`\`bash
# Check journal disk consumption
journalctl --disk-usage

# Clean up journal logs older than 7 days
sudo journalctl --vacuum-time=7d
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_9_3",
        moduleId: "m9",
        title: "journalctl",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 3,
        description: "Querying journald: priority filtering (-p err), time windows (--since), kernel logs (-k), output formatting.",
        content: `### Querying Logs with journalctl

#### Key Topics Covered:
- Priority levels: \`emerg\` (0), \`alert\` (1), \`crit\` (2), \`err\` (3), \`warning\` (4), \`notice\` (5), \`info\` (6), \`debug\` (7)
- Filtering errors: \`journalctl -p err..emerg\`
- Time window queries: \`journalctl --since "1 hour ago"\` or \`--since "2026-11-01"\`
- Kernel messages only: \`journalctl -k\`

\`\`\`bash
# Query all system errors from the last 2 hours
journalctl -p err..emerg --since "2 hours ago" --no-pager
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_9_4",
        moduleId: "m9",
        title: "Log rotation",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 4,
        description: "Logrotate configuration: /etc/logrotate.conf, /etc/logrotate.d/*, daily/weekly rotation, compression, postrotate hooks.",
        content: `### Logrotate: Log Rotation & Retention

#### Key Topics Covered:
- The logrotate daemon configuration: \`/etc/logrotate.conf\` and modular files in \`/etc/logrotate.d/*\`
- Key directives: \`daily\`, \`rotate 14\`, \`compress\`, \`delaycompress\`, \`missingok\`, \`notifempty\`
- Testing rotation without waiting: \`logrotate -d <config>\` (dry run) and \`logrotate -f <config>\` (force)
- \`postrotate\` scripts to reload running service daemons

\`\`\`conf
# /etc/logrotate.d/myapp
/var/log/myapp/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 deployer deployer
    postrotate
        systemctl reload myapp > /dev/null 2>&1 || true
    endscript
}
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_9_5",
        moduleId: "m9",
        title: "Kernel logs (dmesg)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 5,
        description: "Kernel ring buffer: dmesg -T human timestamps, detecting hardware faults, Out-Of-Memory (OOM) killer events.",
        content: `### Kernel Ring Buffer: dmesg

#### Key Topics Covered:
- Inspecting the kernel ring buffer with \`dmesg\`
- Formatting human-readable timestamps with \`dmesg -T\`
- Detecting hardware faults, disk I/O errors, interface link resets
- Diagnosing Out-Of-Memory (OOM) killer terminations

\`\`\`bash
# Check OOM killer invocations
sudo dmesg -T | grep -i -E "oom|out of memory|killed process"

# Inspect disk or SCSI bus errors
sudo dmesg -T | grep -i -E "error|sda|sdb|nvme"
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m10",
    courseId: "c1",
    title: "10. Storage/Backup Management",
    order: 10,
    lessons: [
      {
        id: "l_10_1",
        moduleId: "m10",
        title: "tar, gzip, rsync",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Archiving and compression: tar flags (-czvf, -xzvf), gzip, and differential synchronization with rsync.",
        content: `### Archiving & Sync: tar, gzip, rsync

#### Key Topics Covered:
- Creating compressed archives: \`tar -czvf <archive.tar.gz> <source_dir>\`
- Inspecting contents without extracting: \`tar -tzvf <archive.tar.gz>\`
- Extracting archives: \`tar -xzvf <archive.tar.gz> -C /destination/\`
- High-velocity differential synchronization with \`rsync\`:
  - \`-a\`: archive mode (preserves permissions, ownership, timestamps, symlinks)
  - \`-v\`: verbose
  - \`-z\`: compression during transit
  - \`-P\`: progress bar and resume interrupted transfers
  - \`--delete\`: removes orphaned destination files

\`\`\`bash
# Create timestamped tarball
tar -czvf /backup/app_$(date +%F).tar.gz -C /opt app

# Sync directory
rsync -avzP --delete /opt/app/ /backup/app_mirror/
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_2",
        moduleId: "m10",
        title: "Incremental backup",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Differential vs incremental backup strategies, rsync hardlink rotation (--link-dest), backup rotation scripts.",
        content: `### Incremental Backup Strategies

#### Key Topics Covered:
- Full backup vs differential vs incremental
- Space-efficient daily snapshots using \`rsync --link-dest\` (creates hard links to unchanged files from previous day)
- Backup retention and pruning using \`find -mtime\`

\`\`\`bash
# Incremental backup using previous backup as reference
rsync -a --delete --link-dest=/backup/yesterday /source/ /backup/today/

# Prune archives older than 30 days
find /backup -name "*.tar.gz" -type f -mtime +30 -delete
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_3",
        moduleId: "m10",
        title: "Snapshot tools",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Point-in-time snapshots: LVM snapshots (lvcreate -s), btrfs / zfs snapshot basics, disaster recovery.",
        content: `### Point-in-Time Snapshot Tools

#### Key Topics Covered:
- Copy-On-Write (COW) snapshot architecture
- Creating LVM volume snapshots: \`lvcreate -L 2G -s -n lv_snap /dev/vg/lv_data\`
- Mounting read-only snapshot for consistent backups
- Merging / restoring snapshot: \`lvconvert --merge\`
- Btrfs and ZFS instantaneous subvolume snapshots

\`\`\`bash
# Create 2GB COW snapshot of logical volume
sudo lvcreate -L 2G -s -n data_snap /dev/vg_storage/lv_data

# Mount snapshot to backup consistent state
sudo mount -o ro /dev/vg_storage/data_snap /mnt/snapshot
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_4",
        moduleId: "m10",
        title: "Remote backup (scp, sftp)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Secure network file transfers: scp, interactive sftp, automated transfers with SSH key authentication.",
        content: `### Remote Secure Backup: scp, sftp

#### Key Topics Covered:
- Secure copy over SSH: \`scp -P <port> -r <source> <user>@<host>:<dest>\`
- Interactive and batch scriptable SFTP: \`sftp -b <batchfile> <user>@<host>\`
- Automating offsite backups with non-interactive SSH keypairs

\`\`\`bash
# Push compressed backup to remote storage server
scp -i ~/.ssh/backup_key /backup/app_latest.tar.gz backup-user@10.0.1.200:/data/incoming/
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m11",
    courseId: "c1",
    title: "11. Security Management",
    order: 11,
    lessons: [
      {
        id: "l_11_1",
        moduleId: "m11",
        title: "SSH configuration",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "OpenSSH server hardening (/etc/ssh/sshd_config): custom port, disabling root password login, limiting ciphers.",
        content: `### OpenSSH Server Hardening (/etc/ssh/sshd_config)

#### Key Topics Covered:
- \`PermitRootLogin no\`: prevent direct root login
- \`PasswordAuthentication no\`: mandate cryptographic keys
- \`Port 2222\`: mitigate opportunistic port scanners
- \`AllowGroups devops-admins\`: enforce group authorization
- Validating config syntax: \`sudo sshd -t\`

\`\`\`bash
# Test sshd syntax before restarting
sudo sshd -t && sudo systemctl reload sshd
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_2",
        moduleId: "m11",
        title: "Keys and key-based authentication",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Asymmetric cryptography: ssh-keygen (Ed25519, RSA), ~/.ssh/authorized_keys, ssh-copy-id, key permissions.",
        content: `### SSH Keys & Key-Based Authentication

#### Key Topics Covered:
- Asymmetric key generation: modern \`ssh-keygen -t ed25519 -C "admin@company.dev"\`
- Distributing public keys: \`ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host\`
- Strict permission requirements:
  - \`~/.ssh\`: \`700\` (\`rwx------\`)
  - \`~/.ssh/authorized_keys\`: \`600\` (\`rw-------\`)
  - Private key: \`600\` (\`rw-------\`)

\`\`\`bash
# Generate keypair
ssh-keygen -t ed25519 -C "admin@company.dev"

# Install public key onto remote server
ssh-copy-id -i ~/.ssh/id_ed25519.pub deployer@192.168.1.100
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_3",
        moduleId: "m11",
        title: "Firewall security rules",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Inbound vs outbound rules, least-privilege port exposure, blocking brute-force IP ranges.",
        content: `### Firewall Security Rules & Ingress Lockdown

#### Key Topics Covered:
- Principle of least exposure: close all non-essential ingress ports
- Restricting management ports (SSH) to bastion hosts or VPN IP blocks
- Rate limiting connections: \`ufw limit 22/tcp\`
- Dropping malicious IP addresses and subnets

\`\`\`bash
# Restrict SSH access to company VPN IP only
sudo ufw allow from 10.8.0.0/24 to any port 22 proto tcp

# Block known abusive IP
sudo ufw deny from 203.0.113.50
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_4",
        moduleId: "m11",
        title: "SELinux / AppArmor",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 4,
        description: "Mandatory Access Control (MAC): SELinux contexts, enforcing vs permissive, AppArmor profiles and aa-status.",
        content: `### Mandatory Access Control: SELinux & AppArmor

#### Key Topics Covered:
- Discretionary Access Control (DAC) vs Mandatory Access Control (MAC)
- SELinux (RHEL/CentOS):
  - Modes: Enforcing, Permissive, Disabled (\`getenforce\`, \`setenforce\`)
  - Contexts: user:role:type:level (\`ls -Z\`, \`ps -Z\`)
  - Restoring default contexts: \`restorecon -Rv /var/www/html\`
- AppArmor (Ubuntu/Debian):
  - Profiles in \`/etc/apparmor.d/\`
  - Modes: Enforce, Complain
  - Inspecting status: \`sudo aa-status\`

\`\`\`bash
# Check AppArmor profile enforcement
sudo aa-status
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_5",
        moduleId: "m11",
        title: "Fail2ban",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "Automated intrusion prevention: monitoring auth.log, jail configuration (/etc/fail2ban/jail.local), ban actions, and unbanning IPs.",
        content: `### Fail2ban Intrusion Prevention

#### Key Topics Covered:
- Log analysis and regex filtering for failed authentication events
- Jails configuration: \`/etc/fail2ban/jail.local\`
- Tuning parameters: \`bantime = 1h\`, \`findtime = 10m\`, \`maxretry = 5\`
- Monitoring active bans: \`fail2ban-client status sshd\`
- Manually unbanning false-positive IPs: \`fail2ban-client set sshd unbanip <IP>\`

\`\`\`bash
# Check Fail2ban jail status
sudo fail2ban-client status sshd

# Unban IP
sudo fail2ban-client set sshd unbanip 192.168.1.50
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m12",
    courseId: "c1",
    title: "12. Environment & Variable Management",
    order: 12,
    lessons: [
      {
        id: "l_12_1",
        moduleId: "m12",
        title: "PATH",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 1,
        description: "Executable search path: order of directories in $PATH, adding custom directories, which/whereis resolution.",
        content: `### The $PATH Environment Variable

#### Key Topics Covered:
- How the shell resolves binary executables across colon-delimited directories in \`$PATH\`
- Appending directory: \`export PATH="/opt/myapp/bin:$PATH"\`
- Locating binaries: \`which <cmd>\`, \`whereis <cmd>\`, \`type <cmd>\`
- Security risk of adding \`.\` (current working directory) into \`$PATH\`

\`\`\`bash
# Print current path
echo $PATH

# Inspect resolution
which python3
whereis nginx
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_2",
        moduleId: "m12",
        title: "bashrc, profile",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Shell initialization lifecycle: login vs non-login shells, /etc/profile, ~/.bash_profile, ~/.bashrc, ~/.profile.",
        content: `### Shell Startup Scripts: bashrc vs profile

#### Key Topics Covered:
- Login Shells (SSH, console): executes \`/etc/profile\` -> \`~/.bash_profile\` or \`~/.profile\`
- Non-Login Interactive Shells (new terminal tab, subshell): executes \`/etc/bash.bashrc\` -> \`~/.bashrc\`
- Non-Interactive Shells (scripts, cron jobs): reads only \`$BASH_ENV\`
- Placing aliases, functions, custom prompts in \`~/.bashrc\`

\`\`\`bash
# Reload changes in current shell
source ~/.bashrc
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_3",
        moduleId: "m12",
        title: "System-wide vs user-level env vars",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 3,
        description: "Global environment in /etc/environment vs user-specific environment files in user home directories.",
        content: `### System-Wide vs User-Level Environment Variables

#### Key Topics Covered:
- System-wide static variables in \`/etc/environment\` (key=value, no export keyword)
- System-wide script hooks in \`/etc/profile.d/*.sh\`
- User-level variables in \`~/.profile\` or \`~/.bashrc\`
- Scope precedence rules

\`\`\`bash
# Set system-wide environment variable
echo "APP_ENV=production" | sudo tee -a /etc/environment
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_4",
        moduleId: "m12",
        title: "Exporting variables",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Shell variables vs environment variables: export keyword, subshell inheritance, printenv, and env.",
        content: `### Exporting Variables

#### Key Topics Covered:
- Local shell variables (not inherited by child subshells) vs exported environment variables
- Exporting: \`export DATABASE_URL="postgres://..."\`
- Passing scoped environment variables inline: \`PORT=8080 node app.js\`
- Inspecting active environment: \`printenv\` and \`env\`

\`\`\`bash
# Local variable (lost in subshell)
VAR="test"
bash -c 'echo $VAR'  # Prints empty

# Exported variable (passed to child processes)
export VAR="test"
bash -c 'echo $VAR'  # Prints test
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m13",
    courseId: "c1",
    title: "13. Job & Task Management",
    order: 13,
    lessons: [
      {
        id: "l_13_1",
        moduleId: "m13",
        title: "Cron jobs",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Crontab format (minute, hour, dom, month, dow), crontab -e, crontab -l, special string shortcuts (@daily, @reboot).",
        content: `### Cron Job Scheduling

#### Key Topics Covered:
- Standard 5-field syntax: \`* * * * * command\` (min, hour, day-of-month, month, day-of-week)
- Managing user crontab: \`crontab -e\` (edit), \`crontab -l\` (list), \`crontab -r\` (remove)
- System-wide crontabs in \`/etc/crontab\` and \`/etc/cron.d/*\`
- Shorthand macros: \`@reboot\`, \`@daily\`, \`@weekly\`, \`@hourly\`

\`\`\`bash
# Edit crontab
crontab -e

# Run health check every 10 minutes
# */10 * * * * /opt/scripts/healthcheck.sh >> /var/log/health.log 2>&1
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_2",
        moduleId: "m13",
        title: "At/batch jobs",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 2,
        description: "One-off task execution: at command syntax, atq queue inspection, atrm job removal, batch execution under low load.",
        content: `### One-Off Task Execution: at & batch

#### Key Topics Covered:
- Scheduling one-time commands with \`at <time_spec>\`
- Viewing queued jobs with \`atq\`
- Removing scheduled jobs with \`atrm <job_id>\`
- Running background tasks only when system CPU load average falls below threshold with \`batch\`

\`\`\`bash
# Schedule script to run at 2:00 AM tomorrow
echo "/opt/scripts/archive_logs.sh" | at 02:00 tomorrow

# List pending jobs
atq
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_3",
        moduleId: "m13",
        title: "Scheduling recurring tasks",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Production scheduling patterns: PATH environment in cron, logging stdout/stderr, avoiding overlapping executions with flock.",
        content: `### Production Recurring Job Patterns

#### Key Topics Covered:
- Defining \`SHELL\` and explicit \`PATH\` at top of crontabs
- Explicit logging of stdout and stderr: \`>> /var/log/app.log 2>&1\`
- Preventing concurrent overlapping job runs using \`flock\`
- Systemd timers as modern alternatives to cron

\`\`\`bash
# Run with flock to prevent concurrent overlapping executions
# 0 * * * * /usr/bin/flock -n /tmp/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_4",
        moduleId: "m13",
        title: "Checking cron logs",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Auditing cron job executions: grep CRON /var/log/syslog, journalctl -u cron, troubleshooting failed cron runs.",
        content: `### Auditing & Troubleshooting Cron Logs

#### Key Topics Covered:
- Locating cron execution traces in \`/var/log/syslog\` or \`/var/log/cron\`
- Querying cron daemon logs via \`journalctl -u cron\`
- Diagnosing common failures: missing environment variables, wrong permissions, incorrect path

\`\`\`bash
# Search syslog for cron job execution history
sudo grep CRON /var/log/syslog | tail -n 20

# Query journald for cron daemon events
journalctl -u cron.service -n 50 --no-pager
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m14",
    courseId: "c1",
    title: "14. Performance Management",
    order: 14,
    lessons: [
      {
        id: "l_14_1",
        moduleId: "m14",
        title: "CPU load (uptime, top, mpstat)",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "CPU load metrics: 1, 5, 15 minute load averages, nproc core capacity comparison, per-core utilization with mpstat.",
        content: `### CPU Load & Multi-Core Utilization

#### Key Topics Covered:
- Deciphering 1, 5, and 15-minute load averages in \`uptime\`
- Comparing load average against CPU cores (\`nproc\`)
- CPU time metrics in \`top\`: \`us\` (user), \`sy\` (kernel), \`ni\` (nice), \`id\` (idle), \`wa\` (iowait)
- Per-core utilization breakdown with \`mpstat -P ALL 1 3\`

\`\`\`bash
# System uptime and load
uptime

# Available logical CPU cores
nproc

# Per-core breakdown
mpstat -P ALL 1 2
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_2",
        moduleId: "m14",
        title: "Memory usage (free, vmstat)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "RAM and swap analysis: free -h, buffer/cache distinction, available vs free memory, paging/swapping metrics with vmstat.",
        content: `### Memory Usage & Paging: free & vmstat

#### Key Topics Covered:
- \`free -h\`: total, used, free, shared, buff/cache, available
- Understanding why "available" memory matters more than "free"
- Diagnosing swap thrashing: \`vmstat 1 5\` (\`si\` swap-in and \`so\` swap-out)
- Continuous non-zero \`si\` / \`so\` indicates memory exhaustion

\`\`\`bash
# Inspect memory and swap in human-readable units
free -h

# Sample virtual memory statistics every second
vmstat 1 5
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_3",
        moduleId: "m14",
        title: "Disk I/O (iostat, dstat)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Storage bottleneck triage: iostat -xz, %util, wait times, real-time IO consumers with iotop.",
        content: `### Storage Bottlenecks & Disk I/O Triaging

#### Key Topics Covered:
- Identifying I/O wait overhead (\`%wa\`)
- Querying extended block statistics: \`iostat -xz 1 3\`
- Key metric: \`%util\` approaching 100% indicates disk saturation
- Real-time per-process I/O consumer monitoring: \`sudo iotop -o\`

\`\`\`bash
# Storage device utilization
iostat -xz 1 3

# Show processes actively generating I/O
sudo iotop -o
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_4",
        moduleId: "m14",
        title: "Network load (nload, iftop)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Network throughput monitoring: interface bandwidth with nload, connection socket bandwidth with iftop, packet errors.",
        content: `### Network Throughput & Bandwidth Monitoring

#### Key Topics Covered:
- Real-time ingress/egress graphs with \`nload\`
- Profiling top socket bandwidth consumers with \`sudo iftop -i eth0\`
- Monitoring interface packet drop counters and errors with \`ip -s link\`

\`\`\`bash
# Check interface errors and drops
ip -s link show dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m15",
    courseId: "c1",
    title: "15. Kernel & Boot Management",
    order: 15,
    lessons: [
      {
        id: "l_15_1",
        moduleId: "m15",
        title: "Boot process (BIOS → GRUB → kernel → systemd)",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "The 4-stage Linux boot sequence: Firmware (UEFI/BIOS) -> Bootloader (GRUB2) -> Kernel init -> Initramfs -> Systemd (PID 1).",
        content: `### Linux Boot Architecture: BIOS to Systemd

#### Key Topics Covered:
- **Phase 1: Firmware (UEFI / BIOS)**: Power-On Self Test (POST), loads boot sector
- **Phase 2: Bootloader (GRUB2)**: Reads \`/boot/grub/grub.cfg\`, presents kernel menu, passes parameters
- **Phase 3: Kernel Execution**: Uncompresses kernel, probes hardware, mounts root read-only
- **Phase 4: Initramfs**: Loads essential disk and RAID drivers, pivots root to actual drive
- **Phase 5: Systemd (PID 1)**: Bootstraps default target (\`multi-user.target\`) and starts daemons

\`\`\`bash
# Analyze boot timeline breakdown
systemd-analyze
systemd-analyze blame | head -n 10
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_2",
        moduleId: "m15",
        title: "Kernel modules (lsmod, modprobe)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Loadable Kernel Modules (LKM): listing modules with lsmod, loading/unloading with modprobe, inspecting with modinfo.",
        content: `### Loadable Kernel Modules: lsmod, modprobe, modinfo

#### Key Topics Covered:
- Why dynamic kernel modules (LKMs) exist
- Listing active modules in memory: \`lsmod\`
- Inspecting module details and parameters: \`modinfo <module_name>\`
- Loading modules with dependency resolution: \`sudo modprobe <module_name>\`
- Unloading modules: \`sudo modprobe -r <module_name>\`
- Blacklisting modules in \`/etc/modprobe.d/*.conf\`

\`\`\`bash
# List modules
lsmod | grep -i overlay

# Inspect module info
modinfo overlay

# Load module
sudo modprobe overlay
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_3",
        moduleId: "m15",
        title: "GRUB configuration",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 3,
        description: "Bootloader parameters: /etc/default/grub, editing GRUB_CMDLINE_LINUX, regenerating config with update-grub.",
        content: `### GRUB2 Bootloader Configuration

#### Key Topics Covered:
- Primary configuration file: \`/etc/default/grub\`
- Appending kernel boot arguments to \`GRUB_CMDLINE_LINUX_DEFAULT\`
- Setting default kernel or boot timeout (\`GRUB_TIMEOUT=5\`)
- Regenerating binary grub configuration: \`sudo update-grub\` (Ubuntu/Debian) or \`sudo grub2-mkconfig -o /boot/grub2/grub.cfg\` (RHEL)

\`\`\`bash
# After editing /etc/default/grub, regenerate configuration
sudo update-grub
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_4",
        moduleId: "m15",
        title: "Initramfs",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Initial RAM filesystem: role of initramfs, inspecting contents with lsinitramfs, rebuilding with update-initramfs -u.",
        content: `### Initramfs: Initial RAM Filesystem

#### Key Topics Covered:
- Why initramfs is needed: chicken-and-egg problem of mounting root storage without root storage drivers
- Inspecting files inside initramfs image: \`lsinitramfs /boot/initrd.img-$(uname -r)\`
- Rebuilding initramfs after new storage/network drivers: \`sudo update-initramfs -u\`

\`\`\`bash
# Update initramfs for current kernel
sudo update-initramfs -u -k $(uname -r)
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m16",
    courseId: "c1",
    title: "16. Shell & Script Management",
    order: 16,
    lessons: [
      {
        id: "l_16_1",
        moduleId: "m16",
        title: "Bash scripting",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Shell script fundamentals: #!/usr/bin/env bash shebang, strict mode (set -euo pipefail), script arguments ($1, $@, $#).",
        content: `### Production Bash Scripting Fundamentals

#### Key Topics Covered:
- Portable shebang: \`#!/usr/bin/env bash\`
- Strict defensive bash mode: \`set -euo pipefail\`
  - \`-e\`: exit immediately if any command returns non-zero
  - \`-u\`: treat unset variables as an error
  - \`-o pipefail\`: return value of pipeline is status of last failed command
- Positional parameters: \`$0\` (script name), \`$1..\$9\` (arguments), \`$#\` (count), \`$@\` (all arguments)

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

echo "Executing $0 with $# arguments..."
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_2",
        moduleId: "m16",
        title: "Functions, loops",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Modular scripting: writing bash functions, local variable scoping, for loops, while loops, and until loops.",
        content: `### Bash Functions & Control Loops

#### Key Topics Covered:
- Defining functions with \`local\` variable scoping to prevent global leakage
- \`for\` loops over lists and file globs
- \`while read -r line\` loops for reading files line by line
- Error handling inside functions and returning custom status codes (\`return 1\`)

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

log() {
    local message="$1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $message"
}

for host in "server1" "server2" "server3"; do
    log "Checking connection to $host..."
done
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_3",
        moduleId: "m16",
        title: "Automation scripts",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 3,
        description: "Real-world DevOps automation: server health audit, automated backup scripts, log cleanup automation, error alerting.",
        content: `### DevOps Automation Scripts

#### Key Topics Covered:
- Structuring production automation scripts
- Signal traps for graceful cleanup: \`trap cleanup EXIT INT TERM\`
- Automated server health audits
- Automated database and filesystem backup rotation

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

cleanup() {
    echo "Script finished or interrupted. Cleaning temporary files..."
    rm -f /tmp/lock.pid
}
trap cleanup EXIT

echo "Performing automated system audit..."
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_4",
        moduleId: "m16",
        title: "Script execution & permissions",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Script execution mechanisms: chmod +x vs running with bash script.sh, source / . script vs subshell execution.",
        content: `### Script Execution & Permissions

#### Key Topics Covered:
- Making script directly executable: \`chmod +x script.sh\` -> \`./script.sh\`
- Executing via shell interpreter: \`bash script.sh\` (does not require execute bit)
- Sourcing script in current shell: \`source script.sh\` or \`. script.sh\` (runs in parent shell environment)
- Subshell execution: \`(cd /tmp && ls)\` (preserves parent working directory and environment)

\`\`\`bash
# Make script executable
chmod 750 /opt/scripts/deploy.sh

# Execute in child process
./deploy.sh
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  }
];


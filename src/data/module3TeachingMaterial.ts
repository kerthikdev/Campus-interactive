// Complete Verbatim Teaching Material for Module 3: File Permission Management

export const module3FullMaterial = `# Module 3: File Permission Management – Linux System Administration
**Complete Teaching Material**
- Beginner to Advanced
- DevOps practical focus

---

## 5 Core Topics
1. **01 chmod** – Symbolic vs octal modes (4-2-1), read, write, execute on files vs directories
2. **02 chown** – Changing user ownership, recursive ownership (-R), and transferring system assets
3. **03 chgrp** – Changing group ownership of files and directories without altering user owner
4. **04 umask** – Default file creation masks, calculating effective permissions for new files and directories
5. **05 ACLs (Access Control Lists)** – POSIX ACLs: getfacl, setfacl, granular permissions, and default inheritance

**Learning Outcome:** Students will master the Linux security model, discretionary access control (DAC), octal and symbolic permission modes, special bits (SUID, SGID, Sticky Bit), umask calculation, and fine-grained POSIX Access Control Lists.

---

## 1. Learning Objectives
By the end of this module, students should be able to:
1. Understand Linux user, group, and others permission triads (\`rwx\`).
2. Calculate and apply permissions using octal notation (4-2-1) and symbolic modes.
3. Understand the critical differences between read, write, and execute on **files** versus **directories**.
4. Transfer ownership of files and directory trees using \`chown\` and \`chown -R\`.
5. Delegate group ownership using \`chgrp\` and \`chgrp -R\`.
6. Calculate effective permissions using \`umask\` and configure persistent enterprise masks.
7. Understand and configure special permissions: **SUID**, **SGID**, and the **Sticky Bit**.
8. Inspect, configure, and troubleshoot POSIX Access Control Lists using \`getfacl\` and \`setfacl\`.
9. Troubleshoot permission denied incidents in CI/CD, web servers, and container environments.
10. Implement secure least-privilege access across production Linux servers.

---

## Topic 1: chmod – Managing File Modes & Access Permissions
*25-minute core lesson*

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
| **SUID** (Set UID) | \`4000\` | Executable files | Process runs with the privileges of the **file owner**, not the invoking user. | \`/usr/bin/passwd\` (\`-rwsr-xr-x\`) |
| **SGID** (Set GID) | \`2000\` | Directories | New files created inside **inherit the group** of the parent directory. | \`/opt/shared_team\` (\`drwxrwsr-x\`) |
| **Sticky Bit** | \`1000\` | Directories | Only file owner or root can delete/rename files inside. | \`/tmp\` (\`drwxrwxrwt\`) |

\`\`\`bash
# Set SGID on collaborative directory
chmod 2775 /opt/dev_team
chmod g+s /opt/dev_team

# Set Sticky Bit on shared scratch directory
chmod 1777 /opt/shared_scratch
chmod +t /opt/shared_scratch
\`\`\`

---

## Topic 2: chown – Changing User and Group Ownership
*20-minute core lesson*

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
\`\`\`

---

## Topic 3: chgrp – Changing Group Ownership
*20-minute core lesson*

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
\`\`\`

---

## Topic 4: umask – Default File Creation Masks
*25-minute core lesson*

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
- **System-wide:** Configure in \`/etc/profile\`, \`/etc/login.defs\`, or \`/etc/profile.d/custom-umask.sh\`.

---

## Topic 5: POSIX Access Control Lists (ACLs)
*30-minute core lesson · Advanced Security*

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
\`\`\`

---

## 5. Complete Practical Lab – Permission Hardening
*Hands-on DevOps Scenario*

### Scenario: Secure an Enterprise Web Application Environment
Configure a multi-tiered directory hierarchy for an e-commerce API server with strict privilege separation.

\`\`\`bash
# Step 1: Create directory tree
sudo mkdir -p /opt/ecommerce/{code,logs,keys,public}

# Step 2: Configure ownership
sudo chown -R root:www-data /opt/ecommerce
sudo chown -R deployer:developers /opt/ecommerce/code

# Step 3: Configure base permissions
sudo chmod 750 /opt/ecommerce/code
sudo chmod 770 /opt/ecommerce/logs
sudo chmod 700 /opt/ecommerce/keys
sudo chmod 755 /opt/ecommerce/public

# Step 4: Apply Sticky Bit on shared logs directory
sudo chmod +t /opt/ecommerce/logs

# Step 5: Configure ACLs for QA Engineer
sudo setfacl -m u:qa_tester:rx /opt/ecommerce/code
sudo setfacl -m u:qa_tester:r /opt/ecommerce/logs

# Step 6: Configure Default ACL for automatic log permissions
sudo setfacl -d -m g:log_monitors:r /opt/ecommerce/logs

# Step 7: Verification
ls -ld /opt/ecommerce/*
getfacl /opt/ecommerce/logs
\`\`\`

---

## 6. Troubleshooting Scenarios

| Scenario | Symptom | Investigation Command | Root Cause & Resolution |
| --- | --- | --- | --- |
| **Directory Traversal** | Cannot \`cd /data\` despite having \`r--\` | \`ls -ld /data\` | Missing execute bit on directory. Fix: \`chmod +x /data\`. |
| **SSH Key Rejection** | "Permissions 0644 for id_rsa are too open" | \`ls -l ~/.ssh\` | Private keys must be \`600\` and \`~/.ssh\` must be \`700\`. Fix: \`chmod 600 ~/.ssh/id_*\`. |
| **Web Server 403** | Nginx returns \`403 Forbidden\` | \`namei -l /var/www/html/index.html\` | Missing execute bit on parent path. Ensure \`www-data\` can traverse parent dirs. |
| **ACL Effective Block** | User has \`rwx\` ACL but cannot write | \`getfacl file\` | ACL mask is restricting access. Fix: \`setfacl -m m::rwx file\`. |
| **Cannot Delete File** | User has \`rwx\` on file but cannot delete | \`ls -ld .\` | Deletion is controlled by directory write permission, not file permissions! |
| **Accidental File Erase** | User deletes others' files in \`/tmp\` | \`ls -ld /tmp\` | Missing sticky bit. Fix: \`chmod +t /tmp\`. |

---

## 7. Knowledge Assessment – Questions
1. What does the octal value \`755\` mean in symbolic notation?
2. If a user has \`r--\` permission on a directory, can they execute \`cd\` into it?
3. What is the difference between \`chmod 644\` and \`chmod 600\`?
4. When should you use \`chown\` versus \`chgrp\`?
5. How does \`umask 027\` affect a newly created text file?
6. What is the SUID bit, and why is it dangerous on user-writable binaries?
7. What is the purpose of the Sticky Bit on \`/tmp\`?
8. How does an ACL mask modify effective permissions?
9. How do you verify whether a file has extended ACLs using standard \`ls\`?
10. How do you configure a directory so all new files inherit specific group access?

---

## 8. Final Command Cheat Sheet

| Command | Purpose | Example |
| --- | --- | --- |
| \`chmod\` | Change file mode permissions | \`chmod 755 script.sh\` |
| \`chmod u+x\` | Grant execute to user owner | \`chmod u+x deploy.sh\` |
| \`chmod -R\` | Recursive permission change | \`chmod -R 644 /var/www\` |
| \`chown\` | Change user and group ownership | \`chown www-data:www-data file\` |
| \`chown -R\` | Recursive ownership change | \`chown -R deployer:devs /app\` |
| \`chgrp\` | Change group ownership | \`chgrp developers code.py\` |
| \`umask\` | View or set default mask | \`umask 027\` |
| \`getfacl\` | View file access control lists | \`getfacl /data/reports\` |
| \`setfacl -m\` | Modify or add ACL rule | \`setfacl -m u:alice:rw file\` |
| \`setfacl -x\` | Remove specific ACL entry | \`setfacl -x u:alice file\` |
| \`setfacl -b\` | Remove all extended ACLs | \`setfacl -b file\` |
| \`setfacl -d\` | Set default inheriting ACL | \`setfacl -d -m g:devs:rx /srv\` |
| \`chmod +t\` | Set Sticky Bit on directory | \`chmod +t /tmp\` |
| \`chmod g+s\` | Set SGID on directory | \`chmod g+s /collab\` |
`;


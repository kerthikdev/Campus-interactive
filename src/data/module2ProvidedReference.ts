// Adapted from the supplied Linux Administration Masterclass Module 2.
export const module2ProvidedReference = `# Linux Administration Masterclass — Module 2: File & Directory Management

Beginner → Intermediate → Advanced → Production DevOps

Linux File & Directory Management is a fundamental skill for DevOps engineers, Linux administrators, cloud engineers, and SREs.

In production, you need to manage application files, configuration files, logs, deployment artifacts, symbolic links, directories, backups, and filesystem attributes safely.

This module covers Linux filesystem fundamentals, essential commands, internal behavior, troubleshooting, real-world use cases, and hands-on labs.

## Complete syllabus

1. **Linux Filesystem Fundamentals & Inodes**
2. **Absolute & Relative Paths**
3. **Creating Files & Directories**
4. **Viewing & Inspecting Files**
5. **Copying Files & Directories**
6. **Moving & Renaming Files**
7. **Deleting Files & Directories Safely**
8. **Searching & Locating Files**
9. **Hard Links vs Symbolic Links**
10. **File Attributes: chattr & lsattr**
11. **Filesystem Hierarchy Standard (FHS)**
12. **File Metadata, Timestamps & Types**
13. **Production DevOps: Releases & Rollback**
14. **Troubleshooting File & Directory Failures**
15. **Hands-On Labs, Interview Review & Readiness**

## 1. Linux filesystem fundamentals

### 1.1 What is a filesystem?

A filesystem organizes and stores data on storage devices.

Linux supports multiple filesystem types, including:

| Filesystem | Typical use                             |
| ---------- | --------------------------------------- |
| ext4       | General-purpose Linux servers           |
| XFS        | Enterprise and cloud server storage     |
| Btrfs      | Snapshots and advanced storage features |
| tmpfs      | Memory-backed temporary storage         |
| NFS        | Shared network filesystems              |
| overlayfs  | Container image and writable layers     |

Linux presents files and directories under a single directory tree rooted at \`/\`.

\`\`\`text
/ -> home, etc, var, usr, opt, srv, proc, sys, run
\`\`\`

Unlike Windows, which commonly exposes separate drive letters, Linux mounts filesystems at locations in one directory hierarchy.

For example, a separate disk can be mounted at \`/data\` and accessed as part of the same tree.

### 1.2 What is an inode?

An inode is a filesystem data structure that stores metadata about a file.

For typical Unix-style filesystems, it contains information such as:

- File type and permissions.
- Owner UID and group GID.
- File size.
- Timestamps.
- Link count.
- References to file data blocks or extents.

A filename is stored in a directory entry that associates the name with an inode.

**Directory entry: report.txt**

**Inode 48291**

Ownership · Permissions · Size · Timestamps · Data references

**File data blocks**

Inspect inode numbers:

\`\`\`bash
ls -i report.txt
\`\`\`

Inspect detailed metadata:

\`\`\`bash
stat report.txt
\`\`\`

An inode number is meaningful within a particular filesystem. The same inode number can exist on different filesystems.

## 2. Absolute and relative paths

An **absolute path** begins at the filesystem root \`/\`.

\`\`\`text
/home/alice/projects/app.py
\`\`\`

A **relative path** is interpreted relative to the current working directory.

\`\`\`text
projects/app.py
\`\`\`

Essential commands:

\`\`\`bash
pwd
cd /var/log
cd ..
cd ~
cd -
ls
\`\`\`

| Symbol | Meaning                                          |
| ------ | ------------------------------------------------ |
| \`/\`    | Filesystem root                                  |
| \`.\`    | Current directory                                |
| \`..\`   | Parent directory                                 |
| \`~\`    | Current user's home directory in shell expansion |
| \`-\`    | Previous directory when used with \`cd\`           |

Example:

\`\`\`bash
cd /home/alice
mkdir projects
cd projects
pwd
\`\`\`

Expected result:

\`\`\`text
/home/alice/projects
\`\`\`

### Production best practice

Use explicit absolute paths in automation whenever possible.

For example:

\`\`\`bash
cd /srv/myapp
\`\`\`

is usually more predictable than:

\`\`\`bash
cd ../../myapp
\`\`\`

because automation may execute from different working directories.

## 3. Creating files and directories

### 3.1 Create an empty file

\`\`\`bash
touch app.log
\`\`\`

If the file does not exist, \`touch\` normally creates it. If it already exists, it updates its timestamps.

Create several files:

\`\`\`bash
touch file1.txt file2.txt file3.txt
\`\`\`

Create a file with content:

\`\`\`bash
echo "Hello Linux" > hello.txt
\`\`\`

Append content:

\`\`\`bash
echo "Second line" >> hello.txt
\`\`\`

The \`>\` operator truncates an existing file before writing, while \`>>\` appends.

### 3.2 Create files using a heredoc

\`\`\`bash
cat > config.txt <<'EOF'
APP_NAME=myapp
APP_PORT=8000
APP_ENV=development
EOF
\`\`\`

The quoted delimiter prevents shell variable expansion inside the heredoc.

This technique is useful for generating configuration files in scripts.

### 3.3 Create directories

\`\`\`bash
mkdir projects
\`\`\`

Create nested directories:

\`\`\`bash
mkdir -p projects/backend/config
\`\`\`

Without \`-p\`, \`mkdir\` fails when required parent directories do not exist.

Create several directories:

\`\`\`bash
mkdir logs backups scripts
\`\`\`

Create with permissions:

\`\`\`bash
mkdir -m 750 private-data
\`\`\`

For secure directory creation in automation, \`install -d\` is also useful:

\`\`\`bash
sudo install -d -m 750 -o root -g root /srv/myapp
\`\`\`

### 3.4 Understand hidden files

In Linux, filenames beginning with \`.\` are hidden from ordinary \`ls\` output.

Examples:

\`\`\`text
.bashrc
.profile
.gitignore
.env
\`\`\`

View hidden files:

\`\`\`bash
ls -la
\`\`\`

A hidden filename is not a security mechanism. File permissions and access controls determine whether it can be read.

## 4. Viewing and inspecting files

| Command | Purpose                        |
| ------- | ------------------------------ |
| \`cat\`   | Print file contents            |
| \`less\`  | Read large files interactively |
| \`head\`  | Display beginning of a file    |
| \`tail\`  | Display end of a file          |
| \`file\`  | Identify file type             |
| \`stat\`  | Display metadata               |
| \`wc\`    | Count lines, words, bytes      |
| \`du\`    | Estimate disk usage            |
| \`ls\`    | List directory contents        |

Examples:

\`\`\`bash
cat config.txt
less /var/log/syslog
head -n 20 app.log
tail -n 50 app.log
tail -f app.log
file app.log
stat app.log
wc -l app.log
\`\`\`

\`tail -f\` is particularly useful for monitoring a log file as new lines are appended.

On systemd-based servers, \`journalctl -f -u myapp\` is often preferable for applications writing to the system journal.

### Understanding \`ls -l\`

\`\`\`bash
ls -l app.log
\`\`\`

Example:

\`\`\`text
-rw-r----- 1 deploy developers 4096 Nov 13 20:00 app.log
\`\`\`

| Field        | Meaning           |
| ------------ | ----------------- |
| \`-\`          | Regular file      |
| \`rw-r-----\`  | Permissions       |
| \`1\`          | Hard link count   |
| \`deploy\`     | Owner             |
| \`developers\` | Group             |
| \`4096\`       | Size in bytes     |
| Date/time    | Modification time |
| \`app.log\`    | Filename          |

The first character identifies the file type.

| Character | Type               |
| --------- | ------------------ |
| \`-\`       | Regular file       |
| \`d\`       | Directory          |
| \`l\`       | Symbolic link      |
| \`c\`       | Character device   |
| \`b\`       | Block device       |
| \`p\`       | Named pipe         |
| \`s\`       | Unix domain socket |

## 5. Copying files and directories

### 5.1 Basic \`cp\`

\`\`\`bash
cp source.txt destination.txt
\`\`\`

Copy into another directory:

\`\`\`bash
cp config.txt /tmp/
\`\`\`

Copy multiple files:

\`\`\`bash
cp file1.txt file2.txt /tmp/
\`\`\`

### 5.2 Copy directories

\`\`\`bash
cp -r source-directory destination-directory
\`\`\`

\`-r\` means recursive.

For backup-style copying that preserves metadata and symbolic links:

\`\`\`bash
cp -a source-directory backup-directory
\`\`\`

The \`-a\` option requests archive behavior, preserving metadata as far as supported and permitted.

### 5.3 Important \`cp\` options

| Option     | Purpose                                         |
| ---------- | ----------------------------------------------- |
| \`-r\`, \`-R\` | Recursive copy                                  |
| \`-a\`       | Archive mode                                    |
| \`-i\`       | Prompt before overwriting                       |
| \`-n\`       | Avoid overwriting existing files                |
| \`-v\`       | Verbose output                                  |
| \`-u\`       | Copy when source is newer or destination absent |
| \`--backup\` | Make backup of overwritten files                |

For interactive safety:

\`\`\`bash
cp -iv config.txt config.backup
\`\`\`

For production scripts, do not rely on interactive confirmation. Use explicit destination checks, controlled paths, and failure handling.

### 5.4 \`cp\` vs \`rsync\`

| Feature                     | \`cp\`                    | \`rsync\`   |
| --------------------------- | ----------------------- | --------- |
| Simple local copy           | Excellent               | Excellent |
| Recursive copy              | Yes                     | Yes       |
| Preserve metadata           | Yes                     | Yes       |
| Incremental synchronization | Limited                 | Strong    |
| Remote synchronization      | No native SSH transport | Yes       |
| Dry-run preview             | Not a general feature   | Yes       |

Example:

\`\`\`bash
rsync -av --dry-run /srv/myapp/ /backup/myapp/
\`\`\`

After verifying the changes:

\`\`\`bash
rsync -av /srv/myapp/ /backup/myapp/
\`\`\`

A trailing slash on the source directory matters in \`rsync\`: \`/srv/myapp/\` means its contents.

Be especially careful with \`--delete\`, which can remove destination files.

## 6. Moving and renaming files

Use \`mv\`.

Rename a file:

\`\`\`bash
mv oldname.txt newname.txt
\`\`\`

Move a file:

\`\`\`bash
mv app.log /tmp/
\`\`\`

Move a directory:

\`\`\`bash
mv old-project new-project
\`\`\`

Useful options:

\`\`\`bash
mv -i source.txt destination.txt
mv -n source.txt destination.txt
mv -v source.txt destination.txt
\`\`\`

### How \`mv\` works internally

On the same filesystem, a rename is normally implemented using a filesystem rename operation rather than copying file contents.

This can be extremely fast.

Across filesystems, \`mv\` generally must copy data and then remove the source.

That operation is not atomic in the same way as a rename within one filesystem.

### Production example: atomic configuration replacement

Create a temporary file in the destination directory:

\`\`\`bash
cat > /etc/myapp/config.tmp <<'EOF'
PORT=8000
MODE=production
EOF
\`\`\`

Then, after validating it:

\`\`\`bash
mv /etc/myapp/config.tmp /etc/myapp/config
\`\`\`

This illustrates the concept, but writing under \`/etc\` requires appropriate privileges. A real deployment should also set ownership and permissions, validate content, and consider durability and concurrent updates.

A rename within the same filesystem provides an atomic namespace replacement, but does not by itself guarantee crash durability.

## 7. Deleting files and directories safely

### 7.1 Delete a file

\`\`\`bash
rm file.txt
\`\`\`

Delete multiple files:

\`\`\`bash
rm file1.txt file2.txt
\`\`\`

Prompt before deletion:

\`\`\`bash
rm -i file.txt
\`\`\`

### 7.2 Delete an empty directory

\`\`\`bash
rmdir empty-directory
\`\`\`

### 7.3 Delete a directory recursively

\`\`\`bash
rm -r directory-name
\`\`\`

Force deletion:

\`\`\`bash
rm -rf directory-name
\`\`\`

**Critical production warning**

\`rm -rf\` can irreversibly remove large amounts of data. Never run it against an unverified path, an untrusted variable, or a critical filesystem location.

### Safer automation pattern

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

TARGET="/tmp/myapp-test"

if [[ -d "$TARGET" && "$TARGET" == "/tmp/myapp-test" ]]; then
    rm -r -- "$TARGET"
fi
\`\`\`

This is a basic demonstration of path validation, not a complete defense against symbolic-link races, mount changes, or concurrent modification.

For high-risk deletion, use a dedicated controlled directory, immutable deployment paths, and appropriate backup/recovery procedures.

### Why deleting a file may not free disk space

A process can keep a deleted file open.

Example:

1. An application opens \`app.log\`.
2. An administrator deletes \`app.log\`.
3. The application still holds the file descriptor.
4. Disk blocks remain allocated until the final reference is closed.

Diagnose:

\`\`\`bash
sudo lsof +L1
\`\`\`

This is a common reason disk space remains full after deleting large logs.

The solution may require safely restarting the responsible service or arranging for the process to reopen its log files.

## 8. Searching and locating files

### 8.1 \`find\`

Search by name:

\`\`\`bash
find /srv -name "config.yaml"
\`\`\`

Case-insensitive search:

\`\`\`bash
find /srv -iname "*.log"
\`\`\`

Find regular files:

\`\`\`bash
find /srv -type f
\`\`\`

Find directories:

\`\`\`bash
find /srv -type d
\`\`\`

Find files larger than 100 MiB:

\`\`\`bash
find /var/log -type f -size +100M
\`\`\`

Find files modified more than seven days ago:

\`\`\`bash
find /var/log -type f -mtime +7
\`\`\`

Find files owned by a user:

\`\`\`bash
find /srv -user deploy
\`\`\`

Find empty files:

\`\`\`bash
find /srv -type f -empty
\`\`\`

### 8.2 \`find\` with safe actions

Print matching files first:

\`\`\`bash
find /tmp/myapp-test -type f -name "*.tmp" -print
\`\`\`

Then, when verified:

\`\`\`bash
find /tmp/myapp-test -type f -name "*.tmp" -delete
\`\`\`

\`-delete\` is destructive. Avoid changing the expression's order without understanding how \`find\` evaluates predicates.

### 8.3 \`locate\`

\`locate\` searches an index instead of traversing the filesystem live.

\`\`\`bash
locate nginx.conf
\`\`\`

It can be much faster, but results may be stale or incomplete until the index is updated.

### 8.4 \`which\`, \`type\`, and \`command -v\`

Find executable commands:

\`\`\`bash
command -v python3
type python3
which python3
\`\`\`

For shell scripting, \`command -v\` is generally preferable for checking whether a command is available.

## 9. Hard links vs symbolic links

This is one of the most important Linux filesystem concepts.

### 9.1 Hard links

A hard link is another directory entry referencing the same inode.

Create a file:

\`\`\`bash
echo "Production data" > original.txt
\`\`\`

Create a hard link:

\`\`\`bash
ln original.txt hardlink.txt
\`\`\`

Inspect:

\`\`\`bash
ls -li original.txt hardlink.txt
\`\`\`

Example:

\`\`\`text
48291 -rw-r--r-- 2 user user 16 original.txt
48291 -rw-r--r-- 2 user user 16 hardlink.txt
\`\`\`

Both names reference inode \`48291\`.

Changing the file through either name changes the same underlying file data.

Removing one name does not remove the data while another hard link or open reference remains.

### 9.2 Symbolic links

A symbolic link stores a pathname pointing to another filesystem object.

Create:

\`\`\`bash
ln -s original.txt symlink.txt
\`\`\`

Inspect:

\`\`\`bash
ls -li original.txt symlink.txt
readlink symlink.txt
\`\`\`

A symbolic link has its own inode and contains a target path.

If the target pathname no longer resolves, the symbolic link becomes dangling.

### Visual comparison

\`\`\`text
Hard link: two names -> same inode -> data
Symlink: link inode -> target pathname -> target data
\`\`\`

### 9.3 Comparison

| Feature             | Hard link                    | Symbolic link                      |
| ------------------- | ---------------------------- | ---------------------------------- |
| References          | Same inode                   | Pathname                           |
| Inode number        | Same as target               | Different                          |
| Cross-filesystem    | No                           | Yes                                |
| Directories         | Normally prohibited          | Supported                          |
| Target name removed | Link still accesses data     | Usually becomes dangling           |
| Command             | \`ln\`                         | \`ln -s\`                            |
| Common use          | Multiple names for same file | Configuration and release pointers |

### 9.4 Real-world DevOps example: release symlinks

A common deployment layout:

\`\`\`text
/srv/myapp/
├── releases/
│   ├── release-001/
│   ├── release-002/
│   └── release-003/
└── current -> releases/release-003
\`\`\`

The application service references:

\`\`\`text
/srv/myapp/current
\`\`\`

To prepare a new release, create a temporary symlink in the same directory and rename it over the existing link:

\`\`\`bash
cd /srv/myapp

ln -s releases/release-003 current.next
mv -Tf current.next current
\`\`\`

The \`mv -T\` option is GNU-specific.

This allows an atomic replacement of the symlink on the same filesystem.

However, it does not automatically restart running processes, switch already-open files, or guarantee application-level zero downtime. A deployment system must also handle health checks, database compatibility, and rollback.

## 10. File attributes: \`chattr\` and \`lsattr\`

Linux filesystem attributes are additional flags supported by some filesystems.

They are different from ordinary Unix permission bits.

### 10.1 Inspect file attributes

\`\`\`bash
lsattr file.txt
\`\`\`

Example output:

\`\`\`text
--------------e------- file.txt
\`\`\`

The \`e\` attribute commonly indicates extent-based storage on ext4.

Actual flags depend on filesystem support.

### 10.2 Immutable attribute (\`+i\`)

On a supporting filesystem:

\`\`\`bash
sudo chattr +i important.conf
\`\`\`

The immutable flag prevents ordinary modification, deletion, renaming, and many metadata changes while the flag is active.

Check:

\`\`\`bash
lsattr important.conf
\`\`\`

Remove:

\`\`\`bash
sudo chattr -i important.conf
\`\`\`

**Important:** Immutable does not mean cryptographically protected or permanently undeletable. An appropriately privileged administrator may be able to remove the flag, and support varies across filesystems and environments.

### 10.3 Append-only attribute (\`+a\`)

\`\`\`bash
sudo chattr +a audit.log
\`\`\`

This restricts normal modifications to appending data, subject to filesystem support and privilege rules.

Remove:

\`\`\`bash
sudo chattr -a audit.log
\`\`\`

Append-only attributes can be useful as an additional control for some log files, but they are not a substitute for centralized, tamper-resistant log storage.

### 10.4 Other attributes

| Attribute | Typical meaning                                |
| --------- | ---------------------------------------------- |
| \`i\`       | Immutable                                      |
| \`a\`       | Append-only                                    |
| \`A\`       | Do not update access time                      |
| \`d\`       | Exclude from some dump backups                 |
| \`e\`       | Extents used                                   |
| \`C\`       | Disable copy-on-write on supported filesystems |

Not every flag is supported by every filesystem.

Check the filesystem:

\`\`\`bash
findmnt -T important.conf
\`\`\`

Then test attributes in an isolated environment before applying them to production files.

### Troubleshooting: \`Operation not permitted\`

If \`chattr +i\` fails, possible reasons include:

- Filesystem does not support the flag.
- Insufficient privileges or capabilities.
- Read-only filesystem.
- Container restrictions.
- Filesystem-specific limitations.

Investigate:

\`\`\`bash
findmnt -T important.conf
lsattr important.conf
id
\`\`\`

Do not assume \`sudo\` guarantees that a flag can be changed in every container or mounted filesystem.

## 11. Filesystem Hierarchy Standard (FHS)

The Filesystem Hierarchy Standard describes conventional locations for system files and directories on Unix-like systems.

Not every Linux distribution follows every detail identically. Modern systems also use merged \`/usr\` layouts and distribution-specific conventions.

### 11.1 Important directories

| Directory    | Purpose                                                       | DevOps example               |
| ------------ | ------------------------------------------------------------- | ---------------------------- |
| \`/\`          | Root of the directory tree                                    | All mounted paths            |
| \`/bin\`       | Essential user commands, often linked into \`/usr/bin\`         | \`ls\`, \`cp\`                   |
| \`/sbin\`      | System administration commands, often linked into \`/usr/sbin\` | \`fsck\`, \`ip\` on some systems |
| \`/etc\`       | Host-specific configuration                                   | \`ssh/sshd_config\`            |
| \`/home\`      | Regular users' home directories                               | \`/home/deploy\`               |
| \`/root\`      | Root user's home directory                                    | Root administration files    |
| \`/var\`       | Variable application/system data                              | Logs, caches                 |
| \`/var/log\`   | Log files                                                     | Application logs             |
| \`/var/lib\`   | Persistent variable state                                     | Database or service state    |
| \`/var/cache\` | Cached application data                                       | Package caches               |
| \`/tmp\`       | Temporary files                                               | Short-lived working files    |
| \`/var/tmp\`   | Temporary files often retained longer than \`/tmp\`             | Larger temporary jobs        |
| \`/usr\`       | Installed programs, libraries, shared data                    | \`/usr/bin/python3\`           |
| \`/usr/local\` | Locally installed administrator-managed software              | Custom tools                 |
| \`/opt\`       | Add-on software packages                                      | Vendor applications          |
| \`/srv\`       | Data served by system services                                | Application content          |
| \`/boot\`      | Bootloader/kernel-related files                               | Kernel images                |
| \`/dev\`       | Device nodes                                                  | \`/dev/null\`, disks           |
| \`/proc\`      | Virtual process/kernel information                            | \`/proc/cpuinfo\`              |
| \`/sys\`       | Kernel device and subsystem interface                         | \`/sys/class/net\`             |
| \`/run\`       | Runtime state, commonly tmpfs                                 | PID files, sockets           |
| \`/mnt\`       | Temporary mount point                                         | Mounted recovery disk        |
| \`/media\`     | Removable-media mount points                                  | USB drives                   |

### 11.2 \`/etc\` vs \`/var\` vs \`/usr\` vs \`/opt\`

A useful mental model:

- \`/etc\`: Configuration.
- \`/var\`: Changing state, logs, caches, databases.
- \`/usr\`: Installed operating-system software and shared resources.
- \`/opt\`: Optional or vendor-provided software.

For a custom application, a practical layout might be:

\`\`\`text
/opt/myapp/              Application code
/etc/myapp/              Configuration
/var/lib/myapp/          Persistent application data
/var/log/myapp/          Application logs, if file logging is used
/run/myapp/              Runtime sockets or PID files
\`\`\`

This layout helps separate code, configuration, persistent state, and runtime files.

### 11.3 Important virtual filesystems

\`/proc\` and \`/sys\` are not ordinary persistent disk directories.

For example:

\`\`\`bash
cat /proc/meminfo
cat /proc/cpuinfo
ls /sys/class/net
\`\`\`

These paths expose kernel information and controls.

Some entries are writable and can change kernel behavior. Treat them as system interfaces, not ordinary text files.

## 12. File metadata and timestamps

Linux commonly exposes three primary timestamps:

| Timestamp | Meaning                        |
| --------- | ------------------------------ |
| atime     | Last access time               |
| mtime     | Last content modification time |
| ctime     | Last inode status change time  |

Inspect:

\`\`\`bash
stat file.txt
\`\`\`

Example:

\`\`\`text
Access: 2026-11-13 20:00:00
Modify: 2026-11-13 19:55:00
Change: 2026-11-13 19:56:00
\`\`\`

**Important:** \`ctime\` is not creation time. It is the time of the last inode status change.

Some filesystems also expose a birth or creation timestamp, but it is not universally available.

Update timestamps:

\`\`\`bash
touch file.txt
\`\`\`

Set a particular modification timestamp:

\`\`\`bash
touch -t 202611132000 file.txt
\`\`\`

Access time updates may be affected by mount options such as \`relatime\` and \`noatime\`.

## 13. Production troubleshooting scenarios

### Scenario 1: Application fails because a directory is missing

Error:

\`\`\`text
No such file or directory: /var/lib/myapp/uploads
\`\`\`

Diagnose:

\`\`\`bash
ls -ld /var/lib/myapp
namei -l /var/lib/myapp/uploads
\`\`\`

Fix, after verifying the intended ownership:

\`\`\`bash
sudo install -d -m 750 -o myapp -g myapp /var/lib/myapp/uploads
\`\`\`

Prevent recurrence by creating required directories through Ansible, Terraform provisioning workflows, package installation, or systemd directory-management directives.

### Scenario 2: \`rm\` fails despite root privileges

Error:

\`\`\`text
Operation not permitted
\`\`\`

Check:

\`\`\`bash
lsattr important.conf
findmnt -T important.conf
\`\`\`

Possible causes include immutable attributes, filesystem restrictions, or missing capabilities.

### Scenario 3: A symbolic link points to a missing target

\`\`\`bash
ls -l /srv/myapp/current
readlink /srv/myapp/current
readlink -f /srv/myapp/current
\`\`\`

A dangling symlink can cause application startup failures.

Fix the target or replace the link with a verified release path.

### Scenario 4: Disk is full but \`du\` does not explain usage

Inspect:

\`\`\`bash
df -h
sudo du -xhd1 /var
sudo lsof +L1
\`\`\`

Possible causes include deleted-but-open files, reserved filesystem blocks, or data hidden under mount points.

Also check inode exhaustion:

\`\`\`bash
df -i
\`\`\`

A filesystem can run out of available inodes even when free disk capacity remains.

### Scenario 5: Copying files changes application permissions

A deployment uses:

\`\`\`bash
cp -r source/ destination/
\`\`\`

and unexpectedly changes metadata or ownership behavior.

Inspect:

\`\`\`bash
stat destination/file
getfacl destination/file
\`\`\`

Use an appropriate archive-preserving copy strategy when metadata preservation is required, and explicitly assign runtime ownership after deployment.

## 14. Hands-on practical labs

**Lab completion tracker**

Use the six labs below as your practical checklist.

### Lab 1 · File and directory operations

- Create a Linux practice workspace under your home directory

- Create nested directories using mkdir -p

- Create files using touch, echo and heredocs

- Inspect files using ls, stat and file

- Copy, rename and move test files

- Delete only the designated test files

### Lab 2 · Hard links and symbolic links

- Create a source file

- Create a hard link and compare inode numbers

- Create a symbolic link and inspect its target

- Modify the source and verify both links

- Remove the original pathname and observe behavior

- Explain why the hard link survives

### Lab 3 · File attributes

- Identify the filesystem using findmnt

- Create a disposable configuration file

- Inspect attributes using lsattr

- Test immutable behavior if supported

- Remove the immutable attribute

- Test append-only behavior if supported

### Lab 4 · FHS exploration

- Inspect /etc, /var, /usr and /opt

- Locate SSH server configuration

- Locate application and system logs

- Inspect /proc and /sys

- Find the executable path of python3

- Document appropriate locations for application code, config and data

### Lab 5 · Production deployment structure

- Create an isolated application release directory

- Create two release versions

- Create a current symbolic link

- Switch current to the new release

- Verify the target and simulate rollback

- Explain atomic rename limitations

### Lab 6 · Troubleshooting

- Create a deliberately dangling symbolic link

- Diagnose it with readlink and ls

- Create a missing-directory failure

- Repair it safely

- Inspect disk and inode utilization

- Document root cause and prevention

 

## 15. Interview questions

Try answering each question before checking your notes.

- What is the difference between a file and an inode?

- What is the difference between cp -r and cp -a?

- Why is mv fast on the same filesystem?

- Can hard links cross filesystems?

- What happens when the target of a symlink is deleted?

- Why might deleting a large log file not free space?

- What does chattr +i do?

- What is the difference between /etc and /var?

- What is the difference between mtime and ctime?

- Why can a filesystem be full when df -h shows free space?

- How do you safely deploy using symlinks?

- Why use absolute paths in deployment scripts?

## 16. Essential command reference

| Command    | Purpose                                |
| ---------- | -------------------------------------- |
| \`pwd\`      | Print working directory                |
| \`cd\`       | Change directory                       |
| \`ls\`       | List directory contents                |
| \`mkdir\`    | Create directory                       |
| \`rmdir\`    | Remove empty directory                 |
| \`touch\`    | Create file or update timestamps       |
| \`cat\`      | Display or concatenate files           |
| \`less\`     | Read files interactively               |
| \`head\`     | Read beginning of file                 |
| \`tail\`     | Read end of file                       |
| \`cp\`       | Copy files/directories                 |
| \`mv\`       | Move or rename                         |
| \`rm\`       | Remove files/directories               |
| \`ln\`       | Create hard links                      |
| \`ln -s\`    | Create symbolic links                  |
| \`readlink\` | Read symbolic link target              |
| \`stat\`     | Inspect metadata                       |
| \`file\`     | Identify file type                     |
| \`find\`     | Search filesystem                      |
| \`locate\`   | Search indexed filenames               |
| \`du\`       | Estimate directory/file usage          |
| \`df\`       | Show filesystem capacity               |
| \`lsattr\`   | Inspect filesystem attributes          |
| \`chattr\`   | Modify supported filesystem attributes |
| \`findmnt\`  | Inspect mounts                         |
| \`namei\`    | Resolve path components                |
| \`rsync\`    | Synchronize files and directories      |
| \`getfacl\`  | Inspect ACLs                           |

## 17. Production readiness checklist

You should be able to:

- Create, copy, move, rename, and delete files safely.
- Explain absolute and relative paths.
- Understand inodes and directory entries.
- Distinguish hard links from symbolic links.
- Inspect file types, sizes, timestamps, and metadata.
- Use \`find\` to locate files based on conditions.
- Explain and safely use filesystem attributes.
- Understand the purpose of major FHS directories.
- Design an application directory layout separating code, configuration, logs, and persistent data.
- Troubleshoot dangling links, missing directories, disk-space problems, and deleted-but-open files.
- Build a versioned deployment structure with a rollback strategy.

**Final project:** Create a production-style Linux application directory structure with versioned releases, a \`current\` symbolic link, separate configuration and data directories, and a safe rollback demonstration. Verify each step using \`stat\`, \`readlink\`, \`findmnt\`, and \`ls\`.

The next module is **Linux File Permission Management**, covering \`chmod\`, \`chown\`, \`chgrp\`, \`umask\`, ACLs, setuid, setgid, sticky bits, permission evaluation, and real production security scenarios.
`;

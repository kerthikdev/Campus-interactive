// Complete Verbatim Teaching Material for Module 2: File & Directory Management

export const module2FullMaterial = `# Module 2: File & Directory Management – Complete Linux Administration
**Complete teaching material**
- Beginner to Advanced
- DevOps practical focus

---

## 4 Core Topics
1. **01 File Operations** – Create, copy, move, delete and search
2. **02 Links & Inodes** – Hard links and symbolic links
3. **03 File Attributes** – chattr, lsattr and protection
4. **04 Filesystem Hierarchy** – Linux directories and FHS

**Learning outcome:** Students will understand how Linux stores, organizes, manages, protects, and accesses files and directories.

---

## 1. Learning objectives
By the end of this module, students should be able to:
1. Create, copy, move, rename and delete files and directories.
2. Understand absolute and relative paths.
3. Work with wildcard characters and recursive operations.
4. Understand how Linux identifies files using inodes.
5. Create and troubleshoot hard links and symbolic links.
6. Protect important files using Linux file attributes.
7. Understand the Linux Filesystem Hierarchy Standard (FHS).
8. Identify where applications, logs, configurations, devices and runtime data are stored.
9. Troubleshoot common file and directory management problems.
10. Perform practical file management tasks on a Linux server.

---

## Topic 1: Create, Move, Copy & Delete Files
*25-minute core lesson*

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
Before learning file commands, students must understand paths.

A path tells Linux where a file or directory is located.

There are two important types:

#### A. Absolute path
An absolute path starts from the root directory \`/\`.

**Example:**
\`\`\`text
/home/john/Documents/file.txt
\`\`\`

It identifies the complete location of the file.

**Other examples:**
- \`/etc/ssh/sshd_config\`
- \`/var/log/syslog\`
- \`/usr/bin/python3\`

#### B. Relative path
A relative path starts from the current working directory.

For example, suppose your current location is:
\`\`\`text
/home/john/
\`\`\`

Then:
\`\`\`text
Documents/file.txt
\`\`\`
is a relative path.

#### Important path symbols

| Symbol | Meaning |
| --- | --- |
| \`/\` | Root directory |
| \`.\` | Current directory |
| \`..\` | Parent directory |
| \`~\` | Current user's home directory |
| \`-\` | Previous working directory in \`cd -\` |

**Examples:**
\`\`\`bash
pwd
cd ..
cd .
cd ~
cd -
\`\`\`

#### What is pwd?
\`pwd\` stands for **Print Working Directory**. It displays your current location:
\`\`\`bash
pwd
\`\`\`

#### What is cd?
\`cd\` stands for **Change Directory**:
\`\`\`bash
cd /var/log
\`\`\`
This moves you to \`/var/log\`.

---

### 1.4 Creating files using touch
The \`touch\` command is used to create an empty file if it does not exist.

**Syntax:**
\`\`\`bash
touch filename
\`\`\`

**Example:**
\`\`\`bash
touch file1.txt
\`\`\`

**Create multiple files:**
\`\`\`bash
touch file1.txt file2.txt file3.txt
\`\`\`

**Create files using a path:**
\`\`\`bash
touch /tmp/test.txt
\`\`\`

**Create several files with a naming pattern:**
\`\`\`bash
touch log1.txt log2.txt log3.txt
\`\`\`

**Verify:**
\`\`\`bash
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

**Example:**
\`\`\`bash
mkdir projects
\`\`\`

**Create multiple directories:**
\`\`\`bash
mkdir frontend backend database
\`\`\`

**Create nested directories using \`-p\`:**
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

If \`tree\` is not installed:
\`\`\`bash
sudo apt install tree
\`\`\`

---

### 1.6 Listing files using ls
The \`ls\` command displays files and directories.

**Basic command:**
\`\`\`bash
ls
\`\`\`

#### Important options:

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

**Understand the output:**
\`\`\`text
-rw-r--r-- 1 root root  5.2K Nov 7 app.log
\`\`\`
- \`-rw-r--r--\`: File type and permissions.
- \`1\`: Hard link count.
- \`root\`: Owner.
- \`root\`: Group.
- \`5.2K\`: File size.
- \`Nov 7\`: Modification date.
- \`app.log\`: Filename.

---

### 1.7 Copying files using cp
\`cp\` stands for **Copy**.

**Syntax:**
\`\`\`bash
cp source destination
\`\`\`

**Example:**
\`\`\`bash
cp file1.txt file2.txt
\`\`\`
This creates \`file2.txt\` as a copy of \`file1.txt\`.

**Copy a file into another directory:**
\`\`\`bash
cp file1.txt /home/john/Documents/
\`\`\`

**Copy multiple files:**
\`\`\`bash
cp file1.txt file2.txt /backup/
\`\`\`

#### Important cp options:

**A. Copy with a new name**
\`\`\`bash
cp app.py app_backup.py
\`\`\`

**B. Copy a directory recursively**
\`\`\`bash
cp -r frontend frontend_backup
\`\`\`
The \`-r\` option copies the directory and its contents recursively.

**C. Preserve file attributes**
\`\`\`bash
cp -p config.yaml backup_config.yaml
\`\`\`
This preserves attributes such as timestamps and permissions where possible.

**D. Archive mode**
\`\`\`bash
cp -a /var/www/myapp /backup/myapp
\`\`\`
The \`-a\` option preserves important metadata and copies directories recursively, including symbolic links as links.

**E. Interactive copy**
\`\`\`bash
cp -i file1.txt file2.txt
\`\`\`
Asks before overwriting an existing destination.

**F. Verbose copy**
\`\`\`bash
cp -v file1.txt /backup/
\`\`\`
Displays what is being copied.

#### Real-world DevOps example:
Imagine you are updating a production application's configuration. Before making changes, create a backup:
\`\`\`bash
sudo cp -p /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup
\`\`\`
If your changes cause problems, you have a previous copy to restore.

---

### 1.8 Moving and renaming files using mv
\`mv\` stands for **Move**.

**Syntax:**
\`\`\`bash
mv source destination
\`\`\`

**Move a file into another directory:**
\`\`\`bash
mv app.py /home/john/projects/
\`\`\`

**Rename a file:**
\`\`\`bash
mv oldname.txt newname.txt
\`\`\`

**Move and rename simultaneously:**
\`\`\`bash
mv app.py /backup/application.py
\`\`\`

**Move multiple files:**
\`\`\`bash
mv file1.txt file2.txt /backup/
\`\`\`

#### Important mv options:

| Option | Purpose |
| --- | --- |
| \`-i\` | Ask before overwriting |
| \`-f\` | Force operation |
| \`-v\` | Display operation details |
| \`-n\` | Do not overwrite existing files |

**Example:**
\`\`\`bash
mv -i config.yaml /backup/
\`\`\`

#### How is mv different from cp?

| cp | mv |
| --- | --- |
| Copies the file | Moves the file |
| Original remains | Original location becomes empty |
| Can create duplicates | Changes location or name |
| Used for backup | Used for organization |

> [!NOTE]
> **Technical detail:** Moving within the same filesystem often changes the directory entry without copying all file data. Moving across filesystems generally requires copying the data and removing the original.

---

### 1.9 Deleting files using rm
\`rm\` stands for **Remove**.

**Delete a file:**
\`\`\`bash
rm file1.txt
\`\`\`

**Delete multiple files:**
\`\`\`bash
rm file1.txt file2.txt
\`\`\`

#### Important rm options:

**A. Interactive deletion**
\`\`\`bash
rm -i file1.txt
\`\`\`
Asks before deleting.

**B. Force deletion**
\`\`\`bash
rm -f file1.txt
\`\`\`
Suppresses prompts and ignores missing files.

**C. Recursive deletion**
\`\`\`bash
rm -r directory_name
\`\`\`
Deletes the directory and its contents recursively.

**D. Recursive forced deletion**
\`\`\`bash
rm -rf directory_name
\`\`\`
Deletes recursively without prompting.

> [!WARNING]
> **Production warning:** \`rm -rf\` is dangerous. A wrong path, variable expansion, or missing safeguard can cause significant data loss.
> Never experiment with destructive deletion commands on a production server. Use a dedicated practice directory and verify the path before executing.

#### Removing empty directories:
Use:
\`\`\`bash
rmdir empty_directory
\`\`\`
Unlike \`rm -r\`, \`rmdir\` only removes empty directories.

---

### 1.10 Understanding wildcard patterns (glob patterns)
Wildcards allow you to match multiple filenames. They are particularly useful for log management, backups and file operations.

#### A. Asterisk *
Matches zero or more characters.
\`\`\`bash
ls *.txt
\`\`\`
Lists all files ending with \`.txt\`.

**Example:**
- \`app.txt\`
- \`config.txt\`
- \`backup.txt\`

Delete only matching temporary files:
\`\`\`bash
rm -- *.tmp
\`\`\`

#### B. Question mark ?
Matches exactly one character.
\`\`\`bash
ls file?.txt
\`\`\`
**Matches:** \`file1.txt\`, \`file2.txt\`, \`fileA.txt\`
**Does not match:** \`file10.txt\`

#### C. Square brackets []
Matches one character from a specified set.
\`\`\`bash
ls file[123].txt
\`\`\`
**Matches:** \`file1.txt\`, \`file2.txt\`, \`file3.txt\`

Range example:
\`\`\`bash
ls file[1-5].txt
\`\`\`

#### D. Character ranges
\`\`\`bash
ls [a-z]*
\`\`\`
Matches names beginning with a lowercase letter, subject to the shell's locale and glob rules.

#### Wildcard summary:

| Pattern | Meaning | Example |
| --- | --- | --- |
| \`*\` | Zero or more characters | \`*.log\` |
| \`?\` | Exactly one character | \`file?.txt\` |
| \`[abc]\` | One listed character | \`file[abc].txt\` |
| \`[0-9]\` | One digit | \`file[0-9].log\` |
| \`[a-z]\` | One lowercase letter | \`[a-z]*\` |

> [!IMPORTANT]
> The shell expands glob patterns before executing commands. For example, \`rm *.log\` is generally expanded into matching filenames by the shell. If no file matches, behavior depends on shell settings.

---

### 1.11 Practical demonstration – Build a project directory
Now demonstrate all commands using one realistic DevOps project.

**Scenario:** You are preparing a directory structure for a web application.

**Step 1: Create the project**
\`\`\`bash
mkdir -p ~/linux-lab/project/{frontend,backend,logs,backup,config}
\`\`\`

**Step 2: Create files**
\`\`\`bash
touch ~/linux-lab/project/frontend/index.html
touch ~/linux-lab/project/backend/app.py
touch ~/linux-lab/project/backend/requirements.txt
touch ~/linux-lab/project/config/app.conf
touch ~/linux-lab/project/logs/app.log
\`\`\`

**Step 3: Inspect the directory**
\`\`\`bash
tree ~/linux-lab/project
\`\`\`

Expected structure:
\`\`\`text
project/
├── backend
│   ├── app.py
│   └── requirements.txt
├── backup
├── config
│   └── app.conf
├── frontend
│   └── index.html
└── logs
    └── app.log
\`\`\`

**Step 4: Copy the application**
\`\`\`bash
cp -r ~/linux-lab/project/backend ~/linux-lab/project/backup/
\`\`\`

**Step 5: Rename the configuration file**
\`\`\`bash
mv ~/linux-lab/project/config/app.conf ~/linux-lab/project/config/production.conf
\`\`\`

**Step 6: Create multiple log files**
\`\`\`bash
touch ~/linux-lab/project/logs/app1.log
touch ~/linux-lab/project/logs/app2.log
touch ~/linux-lab/project/logs/app3.log
\`\`\`

**Step 7: List log files using wildcards**
\`\`\`bash
ls ~/linux-lab/project/logs/*.log
\`\`\`

**Step 8: Delete temporary files**
\`\`\`bash
touch ~/linux-lab/project/logs/temp1.tmp
touch ~/linux-lab/project/logs/temp2.tmp

rm ~/linux-lab/project/logs/*.tmp
\`\`\`

**Step 9: Verify the final structure**
\`\`\`bash
tree ~/linux-lab/project
\`\`\`

*Teaching checkpoint: Ask students to explain why cp -r is necessary for directories and why rm -r is required to delete a non-empty directory.*

---

## Topic 2: Hard Links vs Soft Links
*Intermediate Linux concepts*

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

Instead of copying the entire file, Linux allows you to create a link.

**This is useful because:**
- Multiple locations can refer to the same data.
- Applications can access files through different paths.
- You can organize filesystem layouts without duplicating file contents.
- System administrators can manage application files more efficiently.

Linux supports two major types of links:
1. Hard links
2. Symbolic links (soft links)

Before understanding them, students need to understand inodes.

---

### 2.2 What is an inode?
An inode is a filesystem data structure that stores metadata about a filesystem object.

**It contains information such as:**
- File type
- File permissions
- Owner UID
- Group GID
- File size
- Timestamps
- Data block locations
- Link count

An inode does not normally store the filename.

#### Important mental model:
Think of a filesystem as two connected parts:

\`\`\`text
How Linux stores a file:

[ Directory Entry ]
app.py (Filename + references inode 10520)
       ↓
[ Inode 10520 ]
Owner: john | Permissions: 644 | Size: 2 KB | Link count: 1
       ↓
[ Data Blocks ]
Actual file contents stored on disk blocks
\`\`\`

#### How to check an inode number:
\`\`\`bash
ls -i app.py
\`\`\`
Example output:
\`\`\`text
10520 app.py
\`\`\`

Another command:
\`\`\`bash
stat app.py
\`\`\`

**You can inspect:**
- Inode number
- File size
- Permissions
- Owner
- Group
- Link count
- Timestamps

---

### 2.3 What is a hard link?
A hard link is another directory entry pointing to the same inode as the original file.

In simple terms, two different filenames refer to the same underlying file data.

#### Create a hard link:
**Syntax:**
\`\`\`bash
ln original_file hardlink_name
\`\`\`

**Example:**
\`\`\`bash
echo "Hello Linux" > original.txt
ln original.txt hardlink.txt
\`\`\`

**Check:**
\`\`\`bash
ls -li original.txt hardlink.txt
\`\`\`

Example output:
\`\`\`text
10520 -rw-r--r-- 2 john john 12 original.txt
10520 -rw-r--r-- 2 john john 12 hardlink.txt
\`\`\`

**Notice:**
- Both files have the same inode number (\`10520\`).
- Both files have a link count of \`2\`.
- They share the same underlying file data.

#### What happens when we modify one file?
Execute:
\`\`\`bash
echo "New content" >> original.txt
\`\`\`

Now inspect:
\`\`\`bash
cat original.txt
cat hardlink.txt
\`\`\`
Both show the updated content because both filenames reference the same inode.

#### What happens when we delete the original file?
\`\`\`bash
rm original.txt
\`\`\`

Now:
\`\`\`bash
cat hardlink.txt
\`\`\`
The data is still accessible through \`hardlink.txt\`.

**Why?**
Deleting a filename removes one directory entry and reduces the inode's link count. The actual data remains available while a valid link or open file reference keeps it alive.

#### Hard link illustration:
\`\`\`text
original.txt (Directory entry) ──┐
                                 ├──→ [ Inode 10520 ] ──→ [ File Data Blocks ]
hardlink.txt (Directory entry) ──┘
\`\`\`

---

### 2.4 Hard link limitations
Hard links have some important restrictions:
1. Normally cannot create hard links to directories.
2. Cannot create hard links across different filesystems.
3. Both filenames reference the same inode.
4. Deleting one filename does not automatically delete the file data if another link remains.

**Example:**
\`\`\`bash
ln /home/john/app.py /backup/app.py
\`\`\`
If \`/home\` and \`/backup\` are on different filesystems, the command will fail with a **cross-device link error**.

**Why?** An inode belongs to a particular filesystem.

---

### 2.5 What is a symbolic link?
A symbolic link, also called a soft link, is a special file containing a pathname that points to another file or directory.

It behaves similarly to a shortcut.

**Example:**
- \`/home/john/app.py\`
- \`/home/john/app-shortcut.py\` (symbolic link pointing to \`/home/john/app.py\`)

#### Create a symbolic link:
**Syntax:**
\`\`\`bash
ln -s target link_name
\`\`\`

**Example:**
\`\`\`bash
echo "Hello Linux" > original.txt
ln -s original.txt softlink.txt
\`\`\`

**Verify:**
\`\`\`bash
ls -l
\`\`\`
Example output:
\`\`\`text
original.txt
softlink.txt -> original.txt
\`\`\`

**Check inode numbers:**
\`\`\`bash
ls -li original.txt softlink.txt
\`\`\`
They have different inode numbers because the symbolic link is its own filesystem object.

#### Access through a symbolic link:
\`\`\`bash
cat softlink.txt
\`\`\`
Linux follows the link and reads the target file.

#### Modify the original file:
\`\`\`bash
echo "Updated data" >> original.txt
cat softlink.txt
\`\`\`
The updated content is visible.

#### Delete the original file:
\`\`\`bash
rm original.txt
cat softlink.txt
\`\`\`
You will receive an error because the symbolic link points to a target that no longer exists. This is called a **broken or dangling symbolic link**.

---

### 2.6 Hard link vs soft link

\`\`\`text
Hard link:
[ file.txt ]      ──┐
                    ├──→ [ Inode 10520: Shared Data ]
[ file-link.txt ] ──┘

Symbolic link:
[ file-link.txt ] (Inode 20450) ──→ Path string "original.txt" ──→ [ original.txt ] (Inode 10520)
\`\`\`

| Feature | Hard link | Symbolic link |
| --- | --- | --- |
| Command | \`ln\` | \`ln -s\` |
| Inode | Same as target | Different |
| Data | Shared | Points to target path |
| Cross filesystem | No | Yes |
| Directory linking | Normally not allowed | Allowed |
| Target deletion | Other hard links still work | Link becomes dangling |
| Target rename | Other hard links still work | May break |
| Link count | Increases target inode link count | Increases symlink inode link count |

---

### 2.7 How to identify symbolic links
Use:
\`\`\`bash
ls -l
\`\`\`
Symbolic links show an arrow: \`softlink.txt -> original.txt\`

Use:
\`\`\`bash
readlink softlink.txt
\`\`\`
Displays the link target.

Resolve the complete path:
\`\`\`bash
readlink -f softlink.txt
\`\`\`

Inspect link metadata itself:
\`\`\`bash
stat softlink.txt
\`\`\`

Follow the link to inspect its target:
\`\`\`bash
stat -L softlink.txt
\`\`\`

---

### 2.8 Real-world DevOps usage
Symbolic links are frequently used in application deployments.

Imagine an application has multiple versions:
\`\`\`text
/opt/myapp/
    releases/
        v1/
        v2/
        v3/
    current -> releases/v2
\`\`\`

The application uses the \`current\` symlink. When deploying version 3, you can change the symlink:
\`\`\`bash
ln -sfn /opt/myapp/releases/v3 /opt/myapp/current
\`\`\`
Now \`current\` points to version 3.

This approach supports version switching and deployment rollbacks, although production deployments should also consider atomic symlink updates, process restarts, and compatibility of persistent data.

#### Practical deployment demonstration:
\`\`\`bash
sudo mkdir -p /opt/demo-app/releases/v1
sudo mkdir -p /opt/demo-app/releases/v2

echo "Version 1" | sudo tee /opt/demo-app/releases/v1/version.txt
echo "Version 2" | sudo tee /opt/demo-app/releases/v2/version.txt

sudo ln -s /opt/demo-app/releases/v1 /opt/demo-app/current
\`\`\`

Check:
\`\`\`bash
cat /opt/demo-app/current/version.txt
\`\`\`

Switch:
\`\`\`bash
sudo ln -sfn /opt/demo-app/releases/v2 /opt/demo-app/current
\`\`\`

Check again:
\`\`\`bash
cat /opt/demo-app/current/version.txt
\`\`\`
Expected output:
\`\`\`text
Version 2
\`\`\`

This is a practical example of how symlinks help DevOps engineers manage application releases.

---

## Topic 3: File Attributes – chattr and lsattr
*Intermediate to Advanced*

### 3.1 What are file attributes?
Linux files have:
- Permissions
- Ownership
- Timestamps
- Inode metadata
- Filesystem-specific attributes

You already learned that permissions control who can read, write and execute a file. But Linux also supports additional filesystem attributes that can restrict certain operations.

**For example:**
- Prevent a file from being modified.
- Allow a file to be modified only by appending data.
- Inspect special file protections.

Two important commands are:
- \`chattr\`
- \`lsattr\`

---

### 3.2 What is chattr?
\`chattr\` stands for **Change Attributes**. It is used to change supported filesystem attributes of files and directories.

**Syntax:**
\`\`\`bash
chattr [operator][attribute] filename
\`\`\`

#### Common operators:

| Operator | Meaning |
| --- | --- |
| \`+\` | Add an attribute |
| \`-\` | Remove an attribute |
| \`=\` | Set attributes to the specified combination |

**Example:**
\`\`\`bash
sudo chattr +i important.txt
\`\`\`
This adds the immutable attribute.

---

### 3.3 What is lsattr?
\`lsattr\` stands for **List Attributes**. It displays special filesystem attributes.

**Syntax:**
\`\`\`bash
lsattr filename
\`\`\`

**Example:**
\`\`\`bash
lsattr important.txt
\`\`\`
Possible output:
\`\`\`text
----i--------- important.txt
\`\`\`
The \`i\` indicates that the immutable attribute is set.

For directory contents recursively, use:
\`\`\`bash
lsattr -R /path/to/directory
\`\`\`

---

### 3.4 Immutable attribute (+i)
The immutable attribute prevents changes to a file through normal filesystem operations.

**Command:**
\`\`\`bash
sudo chattr +i important.txt
\`\`\`

Now try:
\`\`\`bash
echo "New data" >> important.txt
\`\`\`
Expected result:
\`\`\`text
Operation not permitted
\`\`\`

Try deleting:
\`\`\`bash
rm important.txt
\`\`\`
Deletion will also be denied.

Try renaming:
\`\`\`bash
mv important.txt new.txt
\`\`\`
The operation will be denied under normal circumstances because changing the directory entry is restricted by the immutable file attribute.

#### Remove immutable attribute:
\`\`\`bash
sudo chattr -i important.txt
\`\`\`
Now modification and deletion can proceed, subject to ordinary permissions.

Verify:
\`\`\`bash
lsattr important.txt
\`\`\`

> [!NOTE]
> **Important:** Immutable is not encryption or a complete security boundary. A privileged administrator with sufficient capabilities can remove the attribute. It also depends on filesystem support.

---

### 3.5 Append-only attribute (+a)
The append-only attribute allows new data to be appended while preventing normal modification or removal of existing file contents.

**Command:**
\`\`\`bash
sudo chattr +a application.log
\`\`\`

Try appending:
\`\`\`bash
echo "New log entry" >> application.log
\`\`\`
This should work when permissions and filesystem support allow it.

Try overwriting:
\`\`\`bash
echo "Overwrite log" > application.log
\`\`\`
This should fail.

Try deletion:
\`\`\`bash
rm application.log
\`\`\`
This should fail.

#### Remove append-only:
\`\`\`bash
sudo chattr -a application.log
\`\`\`

#### Why is append-only useful?
Imagine an application maintains an important audit log. You want new log entries to be added but do not want existing content casually overwritten or deleted. Append-only can provide an additional safeguard.

However, it does not replace proper centralized logging, backups, restricted access or tamper-resistant audit infrastructure.

---

### 3.6 Immutable vs append-only

| Feature | Immutable +i | Append-only +a |
| --- | --- | --- |
| Read file | Yes, if permissions allow | Yes, if permissions allow |
| Modify existing contents | No | No, through normal operations |
| Append new contents | No | Yes |
| Delete file | No | No |
| Rename file | Restricted | Restricted |
| Remove attribute | With sufficient privilege | With sufficient privilege |

---

### 3.7 Apply attributes to directories
You can also apply attributes to directories.

**Example:**
\`\`\`bash
sudo mkdir /opt/secure-data
sudo chattr +i /opt/secure-data
\`\`\`

The immutable directory attribute restricts changes to the directory entries inside it, including creating, deleting and renaming entries.

**Remove it:**
\`\`\`bash
sudo chattr -i /opt/secure-data
\`\`\`

> [!IMPORTANT]
> \`chattr -R\` applies attributes recursively, but it should be used carefully because it may affect every file and subdirectory below the target.

---

### 3.8 Understanding other common attributes
Linux filesystems may support additional attributes:

| Attribute | Meaning |
| --- | --- |
| \`i\` | Immutable |
| \`a\` | Append-only |
| \`A\` | Do not update access time |
| \`d\` | Exclude from certain dump backups |
| \`S\` | Synchronous updates |
| \`s\` | Secure deletion behavior where supported |
| \`u\` | Undelete-related behavior on supporting filesystems |

Not every filesystem supports every attribute. Some attributes are obsolete, ignored, or have filesystem-specific behavior. Focus on \`i\` and \`a\` first.

---

### 3.9 Practical demonstration
Create a security lab:
\`\`\`bash
mkdir ~/attribute-lab
cd ~/attribute-lab

touch important.conf
touch application.log
\`\`\`

Inspect current attributes:
\`\`\`bash
lsattr *
\`\`\`

Apply immutable:
\`\`\`bash
sudo chattr +i important.conf
\`\`\`

Test:
\`\`\`bash
echo "production=true" >> important.conf
rm important.conf
\`\`\`

Remove immutable:
\`\`\`bash
sudo chattr -i important.conf
\`\`\`

Apply append-only:
\`\`\`bash
sudo chattr +a application.log
\`\`\`

Test append:
\`\`\`bash
echo "Application started" >> application.log
\`\`\`

Test overwrite:
\`\`\`bash
echo "Application stopped" > application.log
\`\`\`

Remove append-only:
\`\`\`bash
sudo chattr -a application.log
\`\`\`

Verify:
\`\`\`bash
lsattr *
\`\`\`

---

### 3.10 Real-world DevOps scenarios

#### Scenario 1: Protect an important configuration file
An administrator wants to prevent accidental modifications to a critical configuration:
\`\`\`bash
sudo chattr +i /etc/example.conf
\`\`\`
When a legitimate update is required:
\`\`\`bash
sudo chattr -i /etc/example.conf
\`\`\`
Make the change, validate it, and reapply the protection if appropriate.

#### Scenario 2: Protect an audit log from ordinary overwrites
\`\`\`bash
sudo chattr +a /var/log/myapp/audit.log
\`\`\`
This can help prevent normal overwrite or deletion operations, but it does not prevent a sufficiently privileged administrator from removing the attribute.

#### Scenario 3: Troubleshoot a file that cannot be deleted
A user reports:
\`\`\`text
rm: cannot remove 'config.txt': Operation not permitted
\`\`\`

Investigate:
\`\`\`bash
lsattr config.txt
\`\`\`
If the output contains \`i\`, investigate whether the immutable flag is intentional. Do not immediately remove it on production systems without authorization.

---

## Topic 4: Linux Filesystem Hierarchy Standard (FHS)
*Core Linux architecture · DevOps essential*

### 4.1 What is a filesystem?
A filesystem is the method an operating system uses to organize, store, retrieve and manage data on storage devices.

For example, when you create:
\`\`\`bash
touch app.py
\`\`\`

Linux needs a way to:
- Store the file's data.
- Record its name and location.
- Track its ownership and permissions.
- Retrieve its contents when requested.
- Manage changes and deletion.

The filesystem handles these responsibilities.

#### Examples of Linux filesystems:

| Filesystem | Common usage |
| --- | --- |
| \`ext4\` | General-purpose Linux filesystem |
| \`XFS\` | Enterprise servers and large filesystems |
| \`Btrfs\` | Snapshots and advanced filesystem features |
| \`ZFS\` | Data integrity and storage management |
| \`tmpfs\` | Memory-backed temporary filesystem |
| \`FAT32\` | Removable storage compatibility |
| \`NTFS\` | Windows-compatible storage |

---

### 4.2 What is FHS?
FHS stands for **Filesystem Hierarchy Standard**. It defines a common directory structure for Linux and Unix-like operating systems.

Different distributions follow this structure with some differences.

#### Why do we need FHS?
Imagine that every Linux distribution stores its configuration files in a different location:
- Ubuntu stores configuration in \`/config\`
- Debian stores it in \`/settings\`
- RHEL stores it in \`/system/config\`

Managing different servers would become difficult. FHS establishes standard locations for important files and directories.

**Core concept:** Linux has one directory hierarchy that begins at \`/\`, called the root directory.

---

### 4.3 Understanding the root directory /
In Linux, everything in the mounted filesystem hierarchy starts from \`/\`.

Unlike Windows, Linux does not normally represent each storage device using a separate drive letter such as \`C:\`, \`D:\` or \`E:\`.

\`\`\`text
/
├── bin
├── boot
├── dev
├── etc
├── home
├── lib
├── media
├── mnt
├── opt
├── proc
├── root
├── run
├── sbin
├── srv
├── sys
├── tmp
├── usr
└── var
\`\`\`

Some modern distributions use symbolic links such as \`/bin\` pointing to \`/usr/bin\`. Therefore, the exact physical layout may vary.

---

### 4.4 Important Linux directories
This is the most important section for practical Linux administration.

#### A. / – Root directory
The top-level directory of the Linux filesystem hierarchy. Everything begins here.
\`\`\`bash
ls /
\`\`\`

#### B. /home – User home directories
Stores regular users' personal directories.
\`\`\`text
/home/
    john/
    david/
    mike/
\`\`\`
When a user named John logs in, their home directory is typically: \`/home/john\`.
\`\`\`bash
ls /home
touch ~/test.txt
\`\`\`
The \`~\` symbol refers to the current user's home directory.

#### C. /root – Root user's home directory
This is the home directory of the root account.

| Directory | Purpose |
| --- | --- |
| \`/\` | Filesystem root |
| \`/root\` | Root user's home |

*Many beginners confuse these two.*

#### D. /etc – Configuration files
\`/etc\` contains system-wide configuration files.
\`\`\`text
/etc/
    passwd
    shadow
    group
    hostname
    hosts
    fstab
    ssh/
    sudoers
\`\`\`

**Important files:**

| File | Purpose |
| --- | --- |
| \`/etc/passwd\` | User account information |
| \`/etc/shadow\` | Password hashes and aging |
| \`/etc/group\` | Group information |
| \`/etc/hostname\` | System hostname |
| \`/etc/hosts\` | Local hostname resolution |
| \`/etc/fstab\` | Filesystem mount configuration |
| \`/etc/ssh/sshd_config\` | SSH server configuration |
| \`/etc/sudoers\` | Sudo authorization rules |

Practical commands:
\`\`\`bash
cat /etc/hostname
cat /etc/hosts
cat /etc/fstab
sudo cat /etc/ssh/sshd_config
\`\`\`

**Real-world DevOps example:**
An application server is not accepting SSH connections. A DevOps engineer might inspect:
\`\`\`bash
sudo sshd -t
sudo systemctl status ssh
sudo journalctl -u ssh
\`\`\`
The SSH server configuration is generally stored under \`/etc/ssh/\`.

#### E. /var – Variable data
\`/var\` stores data that changes frequently while the system operates.
- Logs
- Application data
- Cache
- Mail queues
- Spool files
- Databases (depending on installation)

**Important subdirectories:**

| Directory | Purpose |
| --- | --- |
| \`/var/log\` | System and application logs |
| \`/var/cache\` | Application cache |
| \`/var/tmp\` | Temporary files preserved across reboots in contrast to \`/tmp\` |
| \`/var/spool\` | Queued or spooled data |
| \`/var/lib\` | Persistent application state |
| \`/var/www\` | Common web server content location |

Explore:
\`\`\`bash
ls /var
ls /var/log
ls /var/lib
\`\`\`

**Real-world DevOps scenario:**
Your production server is running out of disk space:
\`\`\`bash
df -h
sudo du -sh /var/*
sudo du -sh /var/log
sudo find /var/log -type f -size +100M
\`\`\`
This is one of the most common Linux troubleshooting activities.

#### F. /proc – Process and kernel information
\`/proc\` is a virtual filesystem that exposes process and kernel information. It does not behave like a normal directory containing ordinary stored files. Most of its entries are generated dynamically by the kernel.
\`\`\`text
/proc/
    cpuinfo
    meminfo
    uptime
    version
    loadavg
    1/
    self/
\`\`\`

Check CPU information:
\`\`\`bash
cat /proc/cpuinfo
\`\`\`
Check memory information:
\`\`\`bash
cat /proc/meminfo
\`\`\`
Check system uptime:
\`\`\`bash
cat /proc/uptime
\`\`\`
Check kernel version:
\`\`\`bash
cat /proc/version
\`\`\`

**What are /proc/1, /proc/2 and so on?**
These are process-specific directories. For example:
\`\`\`bash
ls /proc/1
\`\`\`
PID 1 represents the first userspace process in the relevant PID namespace, typically \`systemd\` on modern Ubuntu and many other distributions.

Find your shell process:
\`\`\`bash
echo $$
ls /proc/$$
\`\`\`

**Real-world DevOps example:**
Inspect memory usage on a server without installing extra monitoring software:
\`\`\`bash
grep MemAvailable /proc/meminfo
\`\`\`

#### G. /sys – Kernel and device information
\`/sys\` is another virtual filesystem that exposes information about hardware devices, kernel subsystems, device drivers, and system buses.
\`\`\`bash
ls /sys
ls /sys/class
ls /sys/block
ls /sys/devices
\`\`\`

Check block devices exposed by the kernel:
\`\`\`bash
ls /sys/block
\`\`\`

**Difference between /proc and /sys:**

| /proc | /sys |
| --- | --- |
| Process and kernel information | Devices, drivers and kernel objects |
| Process-specific information | Device and subsystem information |
| CPU and memory information | Block devices and hardware interfaces |

- \`/proc\` → Processes and kernel information.
- \`/sys\` → System devices and kernel interfaces.

#### H. /dev – Device files
Linux represents devices through special filesystem objects.
\`\`\`text
/dev/
    null
    zero
    random
    urandom
    sda
    tty
\`\`\`

Check:
\`\`\`bash
ls /dev
\`\`\`

**Important devices:**
1. \`/dev/null\`: Discards everything written to it.
   \`\`\`bash
   echo "Hello" > /dev/null
   command > /dev/null 2>&1
   \`\`\`
2. \`/dev/zero\`: Produces an endless stream of zero bytes when read.
   \`\`\`bash
   head -c 10 /dev/zero
   \`\`\`
3. \`/dev/random\` and \`/dev/urandom\`: Provide random data through kernel random number generator interfaces.
4. \`/dev/sda\`: A disk device name (or \`/dev/nvme0n1\`, \`/dev/vda\`, \`/dev/xvda\`).
5. \`/dev/tty\`: Represents the controlling terminal of the current process.

#### I. /usr – User programs and shared resources
\`/usr\` contains installed programs, libraries, documentation and shared resources.

| Directory | Purpose |
| --- | --- |
| \`/usr/bin\` | User commands and programs |
| \`/usr/sbin\` | System administration programs |
| \`/usr/lib\` | Libraries |
| \`/usr/share\` | Architecture-independent shared data |
| \`/usr/local\` | Locally installed software |

Find Python:
\`\`\`bash
which python3
ls -l /usr/bin/python3
\`\`\`

#### J. /bin – Essential user commands
Historically, \`/bin\` contained essential user commands (\`ls\`, \`cp\`, \`mv\`, \`rm\`, \`cat\`, \`bash\`). On many modern distributions, \`/bin\` is a symbolic link to \`/usr/bin\`:
\`\`\`bash
ls -ld /bin
\`\`\`

#### K. /sbin – System administration commands
Historically, \`/sbin\` contained essential system administration utilities (filesystem tools, network configs). On modern distributions, it is often a symlink to \`/usr/sbin\`:
\`\`\`bash
ls -ld /sbin
\`\`\`

#### L. /boot – Boot files
Contains files needed to boot Linux:
- Kernel image (\`vmlinuz\`)
- Early userspace initramfs/initrd (\`initrd.img\`)
- Bootloader configuration (\`grub/\`)
\`\`\`bash
ls -lh /boot
\`\`\`

#### M. /tmp – Temporary files
Stores temporary data used by applications and users. Files in \`/tmp\` may be removed automatically upon reboot. Do not store important persistent data here.
\`\`\`bash
ls -lah /tmp
\`\`\`

#### N. /opt – Optional application software
Used for add-on or third-party application software (\`/opt/jenkins/\`, \`/opt/myapp/\`, \`/opt/monitoring-agent/\`).

#### O. /mnt – Temporary mount point
Used as a mount point for temporarily mounted filesystems:
\`\`\`bash
sudo mkdir -p /mnt/backup
sudo mount /dev/sdb1 /mnt/backup
\`\`\`

#### P. /media – Removable media
Commonly used for removable storage devices (USB drives, memory cards): \`/media/john/USB\`.

#### Q. /run – Runtime data
Stores volatile runtime data about the system since boot (PID files, Unix sockets, service states). Not persistent across reboots.
\`\`\`bash
ls /run
\`\`\`

#### R. /srv – Service data
Contains data served by system services (\`/srv/www/\`, \`/srv/ftp/\`).

---

### 4.5 Complete Linux directory reference

| Directory | Purpose | Real-world example |
| --- | --- | --- |
| \`/\` | Root of hierarchy | Starting point |
| \`/home\` | User home directories | \`/home/john\` |
| \`/root\` | Root user's home | Admin files |
| \`/etc\` | Configuration | SSH, users |
| \`/var\` | Variable data | Logs, application state |
| \`/proc\` | Process/kernel info | CPU and memory |
| \`/sys\` | Device/kernel interfaces | Hardware information |
| \`/dev\` | Device files | Disk, terminal |
| \`/usr\` | Programs and resources | Python, utilities |
| \`/bin\` | Essential commands | \`ls\`, \`cp\` |
| \`/sbin\` | System utilities | Administration tools |
| \`/boot\` | Boot files | Kernel, GRUB |
| \`/tmp\` | Temporary data | Temporary files |
| \`/opt\` | Optional applications | Third-party apps |
| \`/mnt\` | Mount point | Mounted backup disk |
| \`/media\` | Removable media | USB storage |
| \`/run\` | Runtime data | PID and sockets |
| \`/srv\` | Service data | Web/FTP data |

---

### 4.6 How does Linux connect multiple disks?
In Windows, you might see \`C:\`, \`D:\`, \`E:\`. In Linux, storage devices are attached to the existing directory hierarchy through **mount points**.

For example:
- \`/dev/sda1\` → \`/\`
- \`/dev/sdb1\` → \`/data\`
- \`/dev/sdc1\` → \`/backup\`

The directory \`/data\` becomes the access point for the filesystem mounted there.

**Commands to inspect:**
\`\`\`bash
df -h
lsblk
lsblk -f
cat /etc/fstab
\`\`\`

**Understand the difference:**
- **Disk:** Physical or virtual storage device.
- **Partition:** A defined region of a disk.
- **Filesystem:** Structure used to store and organize data.
- **Mount point:** Directory where the filesystem becomes accessible.

---

### 4.7 Practical demonstration – Explore the entire Linux filesystem
Execute these commands one by one:
\`\`\`bash
pwd
ls /
ls /etc
ls /var
ls /var/log
ls /home
ls /root
ls /proc
ls /sys
ls /dev
ls /usr
ls /boot
ls /tmp
ls /opt
ls /mnt
ls /media
ls /run
ls /srv
\`\`\`
*Some directories may be empty or require elevated permissions depending on installation and user privileges.*

---

### 4.8 Real-world DevOps troubleshooting examples

**Scenario 1: Application server disk full**
\`\`\`bash
df -h
sudo du -sh /var/*
\`\`\`
Investigate \`/var/log\` and application data.

**Scenario 2: Find SSH configuration**
\`\`\`bash
ls /etc/ssh/
\`\`\`

**Scenario 3: Check memory usage**
\`\`\`bash
grep -E 'MemTotal|MemAvailable' /proc/meminfo
\`\`\`

**Scenario 4: Check disk devices**
\`\`\`bash
lsblk
\`\`\`

**Scenario 5: Find application installation**
\`\`\`bash
ls /opt
ls /usr/local
\`\`\`

**Scenario 6: Check application logs**
\`\`\`bash
sudo ls -lah /var/log
\`\`\`

**Scenario 7: Check the Linux kernel version**
\`\`\`bash
uname -r
\`\`\`

---

## 5. Complete Practical Lab – Linux File System Administration
*Real-world project*

### Scenario: Build and manage a DevOps project server
You have joined a company as a Junior DevOps Engineer. Your manager asks you to prepare a Linux server directory structure for a web application.

**You must:**
1. Create the application directory structure.
2. Create application files.
3. Copy and move files.
4. Create hard links and symbolic links.
5. Protect important configuration files.
6. Understand where system configurations and logs are stored.
7. Inspect the filesystem and storage devices.

**Step 1: Create project directories**
\`\`\`bash
mkdir -p ~/devops-server/{app,logs,backup,config,scripts}
\`\`\`

**Step 2: Create application files**
\`\`\`bash
touch ~/devops-server/app/app.py
touch ~/devops-server/app/requirements.txt
touch ~/devops-server/config/production.conf
touch ~/devops-server/logs/application.log
touch ~/devops-server/scripts/deploy.sh
\`\`\`

**Step 3: Copy application files**
\`\`\`bash
cp -r ~/devops-server/app ~/devops-server/backup/
\`\`\`

**Step 4: Create a hard link**
\`\`\`bash
ln ~/devops-server/app/app.py ~/devops-server/backup/app-hardlink.py
\`\`\`
Verify:
\`\`\`bash
ls -li ~/devops-server/app/app.py
ls -li ~/devops-server/backup/app-hardlink.py
\`\`\`

**Step 5: Create a symbolic link**
\`\`\`bash
ln -s ~/devops-server/app ~/devops-server/current
\`\`\`
Verify:
\`\`\`bash
ls -l ~/devops-server/
\`\`\`

**Step 6: Protect the configuration**
\`\`\`bash
sudo chattr +i ~/devops-server/config/production.conf
\`\`\`
Test:
\`\`\`bash
echo "DEBUG=false" >> ~/devops-server/config/production.conf
\`\`\`
Remove the protection:
\`\`\`bash
sudo chattr -i ~/devops-server/config/production.conf
\`\`\`

**Step 7: Inspect filesystem hierarchy**
\`\`\`bash
df -h
lsblk
ls /etc
ls /var/log
cat /proc/meminfo
\`\`\`

**Step 8: Final verification**
\`\`\`bash
tree ~/devops-server
\`\`\`

Expected structure:
\`\`\`text
devops-server/
├── app/
│   ├── app.py
│   └── requirements.txt
├── backup/
│   ├── app/
│   │   ├── app.py
│   │   └── requirements.txt
│   └── app-hardlink.py
├── config/
│   └── production.conf
├── current -> app
├── logs/
│   └── application.log
└── scripts/
    └── deploy.sh
\`\`\`

---

## 6. Troubleshooting Scenarios
These scenarios are important because DevOps engineers don't just execute commands. They investigate why something is failing.

| Scenario | Investigation command | What students should discover |
| --- | --- | --- |
| File not found | \`pwd\`, \`ls\`, \`find\` | Wrong path or filename |
| Cannot delete file | \`lsattr filename\` | Possible immutable attribute |
| Symbolic link is broken | \`readlink filename\` | Target path is missing |
| Hard link still works after deletion | \`ls -li\` | Another directory entry references the inode |
| Cannot copy directory | \`cp -r\` | Recursive copying required |
| Disk is full | \`df -h\` | Filesystem capacity |
| Directory consuming too much space | \`du -sh directory\` | Large directory contents |
| Cannot create a file | \`ls -ld directory\` | Permissions or filesystem restrictions |
| Application logs consuming space | \`du -sh /var/log/*\` | Log storage usage |
| Cannot modify protected file | \`lsattr filename\` | Immutable or append-only attribute |

#### Additional commands for troubleshooting:
- Find all log files under \`/home\`:
  \`\`\`bash
  find /home -name "*.log"
  \`\`\`
- Find files larger than 50 MB:
  \`\`\`bash
  find /var/log -type f -size +50M
  \`\`\`
- Check the size of home directories:
  \`\`\`bash
  du -sh /home/*
  \`\`\`
- Check inode usage (a filesystem can run out of available inodes even when it has free disk space):
  \`\`\`bash
  df -i
  \`\`\`
- Identify the type of a file:
  \`\`\`bash
  file app.py
  \`\`\`
- Inspect file metadata:
  \`\`\`bash
  stat app.py
  \`\`\`

---

## 7. Knowledge Assessment – Questions

### Topic 1: File and directory management
1. What is the difference between a file and a directory?
2. What is the difference between absolute and relative paths?
3. What does pwd do?
4. What is the difference between touch and mkdir?
5. What is the purpose of mkdir -p?
6. What is the difference between cp and mv?
7. Why do we use cp -r?
8. What is the difference between rm -r and rmdir?
9. What happens when you execute rm -rf?
10. What are glob patterns?
11. What is the difference between * and ??
12. How do you find files larger than 100 MB?

### Topic 2: Hard links and symbolic links
1. What is an inode?
2. Does an inode store the filename?
3. What is a hard link?
4. What is a symbolic link?
5. What is the difference between ln and ln -s?
6. Why do hard links have the same inode?
7. What happens to a hard link when the original filename is deleted?
8. What happens to a symbolic link when the target is deleted?
9. Why can't hard links normally cross filesystem boundaries?
10. How do you identify a symbolic link?
11. What is a dangling symbolic link?
12. How are symbolic links useful in DevOps deployments?

### Topic 3: File attributes
1. What is the purpose of chattr?
2. What is the purpose of lsattr?
3. What is an immutable attribute?
4. What does chattr +i do?
5. What does chattr -i do?
6. What is an append-only attribute?
7. What is the difference between +i and +a?
8. Can an immutable file be deleted normally?
9. Can a privileged administrator remove the immutable attribute?
10. How would you investigate an Operation not permitted error?

### Topic 4: Filesystem hierarchy
1. What is FHS?
2. What is the difference between / and /root?
3. Where are Linux configuration files stored?
4. Where are system logs stored?
5. What is the purpose of /proc?
6. What is the purpose of /sys?
7. What is the purpose of /dev?
8. What is the difference between /tmp and /var/tmp?
9. Where are third-party applications commonly installed?
10. What is the purpose of /boot?
11. What is the difference between /mnt and /media?
12. How does Linux access multiple disks without drive letters?

---

## 8. Recommended Teaching Schedule
I recommend teaching this module across four sessions:

| Session | Topics | Duration |
| --- | --- | --- |
| Day 1 | Files, directories, paths, touch, mkdir, ls | 60 min |
| Day 2 | cp, mv, rm, wildcards and practical operations | 60 min |
| Day 3 | Inodes, hard links, soft links, chattr, lsattr | 60 min |
| Day 4 | FHS, filesystem exploration and troubleshooting | 60 min |

### Suggested teaching approach:
For every topic, follow this sequence:
1. **Explain the concept:** Explain why the feature exists and what problem it solves.
2. **Demonstrate in a Linux terminal:** Execute commands and explain every argument.
3. **Give students a practical task:** Students independently reproduce the operation.
4. **Break something intentionally:** Create a broken symlink, apply immutable attributes, or use an incorrect path in an isolated lab.
5. **Ask students to debug:** Let them investigate using ls, stat, lsattr, df, du and find.

---

## 9. Final Command Cheat Sheet

| Command | Purpose |
| --- | --- |
| \`pwd\` | Current directory |
| \`cd\` | Change directory |
| \`touch\` | Create file/update timestamps |
| \`mkdir\` | Create directory |
| \`mkdir -p\` | Create nested directories |
| \`ls -lah\` | Detailed listing |
| \`cp\` | Copy files |
| \`cp -r\` | Copy directories recursively |
| \`cp -a\` | Archive copy |
| \`mv\` | Move or rename |
| \`rm\` | Delete files |
| \`rm -r\` | Delete directories recursively |
| \`rmdir\` | Delete empty directories |
| \`find\` | Search files and directories |
| \`stat\` | Display file metadata |
| \`file\` | Identify file type |
| \`ln\` | Create hard link |
| \`ln -s\` | Create symbolic link |
| \`readlink\` | Read symbolic link target |
| \`lsattr\` | Display file attributes |
| \`chattr\` | Modify file attributes |
| \`df -h\` | Filesystem disk usage |
| \`df -i\` | Inode usage |
| \`du -sh\` | Directory size |
| \`lsblk\` | Display block devices |
| \`tree\` | Display directory structure |
`;


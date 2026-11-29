const e={"m02/overview/s1":{markdown:`# Linux Administration Masterclass — Module 2: File & Directory Management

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
`,html:`<h3 id="theory-linux-administration-masterclass-module-2-file-directory-management">Linux Administration Masterclass — Module 2: File &amp; Directory Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps</p>
<p>Linux File &amp; Directory Management is a fundamental skill for DevOps engineers, Linux administrators, cloud engineers, and SREs.</p>
<p>In production, you need to manage application files, configuration files, logs, deployment artifacts, symbolic links, directories, backups, and filesystem attributes safely.</p>
<p>This module covers Linux filesystem fundamentals, essential commands, internal behavior, troubleshooting, real-world use cases, and hands-on labs.</p>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li><strong>Linux Filesystem Fundamentals &amp; Inodes</strong></li>
<li><strong>Absolute &amp; Relative Paths</strong></li>
<li><strong>Creating Files &amp; Directories</strong></li>
<li><strong>Viewing &amp; Inspecting Files</strong></li>
<li><strong>Copying Files &amp; Directories</strong></li>
<li><strong>Moving &amp; Renaming Files</strong></li>
<li><strong>Deleting Files &amp; Directories Safely</strong></li>
<li><strong>Searching &amp; Locating Files</strong></li>
<li><strong>Hard Links vs Symbolic Links</strong></li>
<li><strong>File Attributes: chattr &amp; lsattr</strong></li>
<li><strong>Filesystem Hierarchy Standard (FHS)</strong></li>
<li><strong>File Metadata, Timestamps &amp; Types</strong></li>
<li><strong>Production DevOps: Releases &amp; Rollback</strong></li>
<li><strong>Troubleshooting File &amp; Directory Failures</strong></li>
<li><strong>Hands-On Labs, Interview Review &amp; Readiness</strong></li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-2-file-directory-management",label:"Linux Administration Masterclass — Module 2: File & Directory Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m02/p1/s1":{markdown:`## 1. Linux filesystem fundamentals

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
`,html:`<h3 id="theory-1-linux-filesystem-fundamentals">1. Linux filesystem fundamentals</h3><h4 id="theory-1-1-what-is-a-filesystem">1.1 What is a filesystem?</h4><p>A filesystem organizes and stores data on storage devices.</p>
<p>Linux supports multiple filesystem types, including:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Filesystem</th>
<th>Typical use</th>
</tr>
</thead>
<tbody><tr>
<td>ext4</td>
<td>General-purpose Linux servers</td>
</tr>
<tr>
<td>XFS</td>
<td>Enterprise and cloud server storage</td>
</tr>
<tr>
<td>Btrfs</td>
<td>Snapshots and advanced storage features</td>
</tr>
<tr>
<td>tmpfs</td>
<td>Memory-backed temporary storage</td>
</tr>
<tr>
<td>NFS</td>
<td>Shared network filesystems</td>
</tr>
<tr>
<td>overlayfs</td>
<td>Container image and writable layers</td>
</tr>
</tbody></table>
</div>
<p>Linux presents files and directories under a single directory tree rooted at <code>/</code>.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/ -&gt; home, etc, var, usr, opt, srv, proc, sys, run
</code></pre></figure>
<p>Unlike Windows, which commonly exposes separate drive letters, Linux mounts filesystems at locations in one directory hierarchy.</p>
<p>For example, a separate disk can be mounted at <code>/data</code> and accessed as part of the same tree.</p>
`,headings:[{id:"theory-1-linux-filesystem-fundamentals",label:"1. Linux filesystem fundamentals",depth:2},{id:"theory-1-1-what-is-a-filesystem",label:"1.1 What is a filesystem?",depth:3}]},"m02/p1/s2":{markdown:`### 1.2 What is an inode?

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
`,html:`<h3 id="theory-1-2-what-is-an-inode">1.2 What is an inode?</h3><p>An inode is a filesystem data structure that stores metadata about a file.</p>
<p>For typical Unix-style filesystems, it contains information such as:</p>
<ul>
<li>File type and permissions.</li>
<li>Owner UID and group GID.</li>
<li>File size.</li>
<li>Timestamps.</li>
<li>Link count.</li>
<li>References to file data blocks or extents.</li>
</ul>
<p>A filename is stored in a directory entry that associates the name with an inode.</p>
<p><strong>Directory entry: report.txt</strong></p>
<p><strong>Inode 48291</strong></p>
<p>Ownership · Permissions · Size · Timestamps · Data references</p>
<p><strong>File data blocks</strong></p>
<p>Inspect inode numbers:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -i report.txt
</code></pre></figure>
<p>Inspect detailed metadata:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat report.txt
</code></pre></figure>
<p>An inode number is meaningful within a particular filesystem. The same inode number can exist on different filesystems.</p>
`,headings:[{id:"theory-1-2-what-is-an-inode",label:"1.2 What is an inode?",depth:3}]},"m02/p2/s1":{markdown:`## 2. Absolute and relative paths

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
`,html:`<h3 id="theory-2-absolute-and-relative-paths">2. Absolute and relative paths</h3><p>An <strong>absolute path</strong> begins at the filesystem root <code>/</code>.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alice/projects/app.py
</code></pre></figure>
<p>A <strong>relative path</strong> is interpreted relative to the current working directory.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>projects/app.py
</code></pre></figure>
<p>Essential commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pwd
cd /var/log
cd ..
cd ~
cd -
ls
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Symbol</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>/</code></td>
<td>Filesystem root</td>
</tr>
<tr>
<td><code>.</code></td>
<td>Current directory</td>
</tr>
<tr>
<td><code>..</code></td>
<td>Parent directory</td>
</tr>
<tr>
<td><code>~</code></td>
<td>Current user&#39;s home directory in shell expansion</td>
</tr>
<tr>
<td><code>-</code></td>
<td>Previous directory when used with <code>cd</code></td>
</tr>
</tbody></table>
</div>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd /home/alice
mkdir projects
cd projects
pwd
</code></pre></figure>
<p>Expected result:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alice/projects
</code></pre></figure>
<h4 id="theory-production-best-practice">Production best practice</h4><p>Use explicit absolute paths in automation whenever possible.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd /srv/myapp
</code></pre></figure>
<p>is usually more predictable than:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd ../../myapp
</code></pre></figure>
<p>because automation may execute from different working directories.</p>
`,headings:[{id:"theory-2-absolute-and-relative-paths",label:"2. Absolute and relative paths",depth:2},{id:"theory-production-best-practice",label:"Production best practice",depth:3}]},"m02/p3/s1":{markdown:'## 3. Creating files and directories\n\n### 3.1 Create an empty file\n\n```bash\ntouch app.log\n```\n\nIf the file does not exist, `touch` normally creates it. If it already exists, it updates its timestamps.\n\nCreate several files:\n\n```bash\ntouch file1.txt file2.txt file3.txt\n```\n\nCreate a file with content:\n\n```bash\necho "Hello Linux" > hello.txt\n```\n\nAppend content:\n\n```bash\necho "Second line" >> hello.txt\n```\n\nThe `>` operator truncates an existing file before writing, while `>>` appends.\n',html:`<h3 id="theory-3-creating-files-and-directories">3. Creating files and directories</h3><h4 id="theory-3-1-create-an-empty-file">3.1 Create an empty file</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch app.log
</code></pre></figure>
<p>If the file does not exist, <code>touch</code> normally creates it. If it already exists, it updates its timestamps.</p>
<p>Create several files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch file1.txt file2.txt file3.txt
</code></pre></figure>
<p>Create a file with content:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>echo &quot;Hello Linux&quot; &gt; hello.txt
</code></pre></figure>
<p>Append content:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>echo &quot;Second line&quot; &gt;&gt; hello.txt
</code></pre></figure>
<p>The <code>&gt;</code> operator truncates an existing file before writing, while <code>&gt;&gt;</code> appends.</p>
`,headings:[{id:"theory-3-creating-files-and-directories",label:"3. Creating files and directories",depth:2},{id:"theory-3-1-create-an-empty-file",label:"3.1 Create an empty file",depth:3}]},"m02/p3/s2":{markdown:`### 3.2 Create files using a heredoc

\`\`\`bash
cat > config.txt <<'EOF'
APP_NAME=myapp
APP_PORT=8000
APP_ENV=development
EOF
\`\`\`

The quoted delimiter prevents shell variable expansion inside the heredoc.

This technique is useful for generating configuration files in scripts.
`,html:`<h3 id="theory-3-2-create-files-using-a-heredoc">3.2 Create files using a heredoc</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat &gt; config.txt &lt;&lt;&#39;EOF&#39;
APP_NAME=myapp
APP_PORT=8000
APP_ENV=development
EOF
</code></pre></figure>
<p>The quoted delimiter prevents shell variable expansion inside the heredoc.</p>
<p>This technique is useful for generating configuration files in scripts.</p>
`,headings:[{id:"theory-3-2-create-files-using-a-heredoc",label:"3.2 Create files using a heredoc",depth:3}]},"m02/p3/s3":{markdown:"### 3.3 Create directories\n\n```bash\nmkdir projects\n```\n\nCreate nested directories:\n\n```bash\nmkdir -p projects/backend/config\n```\n\nWithout `-p`, `mkdir` fails when required parent directories do not exist.\n\nCreate several directories:\n\n```bash\nmkdir logs backups scripts\n```\n\nCreate with permissions:\n\n```bash\nmkdir -m 750 private-data\n```\n\nFor secure directory creation in automation, `install -d` is also useful:\n\n```bash\nsudo install -d -m 750 -o root -g root /srv/myapp\n```\n",html:`<h3 id="theory-3-3-create-directories">3.3 Create directories</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir projects
</code></pre></figure>
<p>Create nested directories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -p projects/backend/config
</code></pre></figure>
<p>Without <code>-p</code>, <code>mkdir</code> fails when required parent directories do not exist.</p>
<p>Create several directories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir logs backups scripts
</code></pre></figure>
<p>Create with permissions:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -m 750 private-data
</code></pre></figure>
<p>For secure directory creation in automation, <code>install -d</code> is also useful:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d -m 750 -o root -g root /srv/myapp
</code></pre></figure>
`,headings:[{id:"theory-3-3-create-directories",label:"3.3 Create directories",depth:3}]},"m02/p3/s4":{markdown:`### 3.4 Understand hidden files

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
`,html:`<h3 id="theory-3-4-understand-hidden-files">3.4 Understand hidden files</h3><p>In Linux, filenames beginning with <code>.</code> are hidden from ordinary <code>ls</code> output.</p>
<p>Examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>.bashrc
.profile
.gitignore
.env
</code></pre></figure>
<p>View hidden files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -la
</code></pre></figure>
<p>A hidden filename is not a security mechanism. File permissions and access controls determine whether it can be read.</p>
`,headings:[{id:"theory-3-4-understand-hidden-files",label:"3.4 Understand hidden files",depth:3}]},"m02/p4/s1":{markdown:"## 4. Viewing and inspecting files\n\n| Command | Purpose                        |\n| ------- | ------------------------------ |\n| `cat`   | Print file contents            |\n| `less`  | Read large files interactively |\n| `head`  | Display beginning of a file    |\n| `tail`  | Display end of a file          |\n| `file`  | Identify file type             |\n| `stat`  | Display metadata               |\n| `wc`    | Count lines, words, bytes      |\n| `du`    | Estimate disk usage            |\n| `ls`    | List directory contents        |\n\nExamples:\n\n```bash\ncat config.txt\nless /var/log/syslog\nhead -n 20 app.log\ntail -n 50 app.log\ntail -f app.log\nfile app.log\nstat app.log\nwc -l app.log\n```\n\n`tail -f` is particularly useful for monitoring a log file as new lines are appended.\n\nOn systemd-based servers, `journalctl -f -u myapp` is often preferable for applications writing to the system journal.\n\n### Understanding `ls -l`\n\n```bash\nls -l app.log\n```\n\nExample:\n\n```text\n-rw-r----- 1 deploy developers 4096 Nov 13 20:00 app.log\n```\n\n| Field        | Meaning           |\n| ------------ | ----------------- |\n| `-`          | Regular file      |\n| `rw-r-----`  | Permissions       |\n| `1`          | Hard link count   |\n| `deploy`     | Owner             |\n| `developers` | Group             |\n| `4096`       | Size in bytes     |\n| Date/time    | Modification time |\n| `app.log`    | Filename          |\n\nThe first character identifies the file type.\n\n| Character | Type               |\n| --------- | ------------------ |\n| `-`       | Regular file       |\n| `d`       | Directory          |\n| `l`       | Symbolic link      |\n| `c`       | Character device   |\n| `b`       | Block device       |\n| `p`       | Named pipe         |\n| `s`       | Unix domain socket |\n",html:`<h3 id="theory-4-viewing-and-inspecting-files">4. Viewing and inspecting files</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>cat</code></td>
<td>Print file contents</td>
</tr>
<tr>
<td><code>less</code></td>
<td>Read large files interactively</td>
</tr>
<tr>
<td><code>head</code></td>
<td>Display beginning of a file</td>
</tr>
<tr>
<td><code>tail</code></td>
<td>Display end of a file</td>
</tr>
<tr>
<td><code>file</code></td>
<td>Identify file type</td>
</tr>
<tr>
<td><code>stat</code></td>
<td>Display metadata</td>
</tr>
<tr>
<td><code>wc</code></td>
<td>Count lines, words, bytes</td>
</tr>
<tr>
<td><code>du</code></td>
<td>Estimate disk usage</td>
</tr>
<tr>
<td><code>ls</code></td>
<td>List directory contents</td>
</tr>
</tbody></table>
</div>
<p>Examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat config.txt
less /var/log/syslog
head -n 20 app.log
tail -n 50 app.log
tail -f app.log
file app.log
stat app.log
wc -l app.log
</code></pre></figure>
<p><code>tail -f</code> is particularly useful for monitoring a log file as new lines are appended.</p>
<p>On systemd-based servers, <code>journalctl -f -u myapp</code> is often preferable for applications writing to the system journal.</p>
<h4 id="theory-understanding-ls-l">Understanding <code>ls -l</code></h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l app.log
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>-rw-r----- 1 deploy developers 4096 Nov 13 20:00 app.log
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>-</code></td>
<td>Regular file</td>
</tr>
<tr>
<td><code>rw-r-----</code></td>
<td>Permissions</td>
</tr>
<tr>
<td><code>1</code></td>
<td>Hard link count</td>
</tr>
<tr>
<td><code>deploy</code></td>
<td>Owner</td>
</tr>
<tr>
<td><code>developers</code></td>
<td>Group</td>
</tr>
<tr>
<td><code>4096</code></td>
<td>Size in bytes</td>
</tr>
<tr>
<td>Date/time</td>
<td>Modification time</td>
</tr>
<tr>
<td><code>app.log</code></td>
<td>Filename</td>
</tr>
</tbody></table>
</div>
<p>The first character identifies the file type.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Character</th>
<th>Type</th>
</tr>
</thead>
<tbody><tr>
<td><code>-</code></td>
<td>Regular file</td>
</tr>
<tr>
<td><code>d</code></td>
<td>Directory</td>
</tr>
<tr>
<td><code>l</code></td>
<td>Symbolic link</td>
</tr>
<tr>
<td><code>c</code></td>
<td>Character device</td>
</tr>
<tr>
<td><code>b</code></td>
<td>Block device</td>
</tr>
<tr>
<td><code>p</code></td>
<td>Named pipe</td>
</tr>
<tr>
<td><code>s</code></td>
<td>Unix domain socket</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-4-viewing-and-inspecting-files",label:"4. Viewing and inspecting files",depth:2},{id:"theory-understanding-ls-l",label:"Understanding ls -l",depth:3}]},"m02/p5/s1":{markdown:"## 5. Copying files and directories\n\n### 5.1 Basic `cp`\n\n```bash\ncp source.txt destination.txt\n```\n\nCopy into another directory:\n\n```bash\ncp config.txt /tmp/\n```\n\nCopy multiple files:\n\n```bash\ncp file1.txt file2.txt /tmp/\n```\n",html:`<h3 id="theory-5-copying-files-and-directories">5. Copying files and directories</h3><h4 id="theory-5-1-basic-cp">5.1 Basic <code>cp</code></h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp source.txt destination.txt
</code></pre></figure>
<p>Copy into another directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp config.txt /tmp/
</code></pre></figure>
<p>Copy multiple files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp file1.txt file2.txt /tmp/
</code></pre></figure>
`,headings:[{id:"theory-5-copying-files-and-directories",label:"5. Copying files and directories",depth:2},{id:"theory-5-1-basic-cp",label:"5.1 Basic cp",depth:3}]},"m02/p5/s2":{markdown:"### 5.2 Copy directories\n\n```bash\ncp -r source-directory destination-directory\n```\n\n`-r` means recursive.\n\nFor backup-style copying that preserves metadata and symbolic links:\n\n```bash\ncp -a source-directory backup-directory\n```\n\nThe `-a` option requests archive behavior, preserving metadata as far as supported and permitted.\n",html:`<h3 id="theory-5-2-copy-directories">5.2 Copy directories</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -r source-directory destination-directory
</code></pre></figure>
<p><code>-r</code> means recursive.</p>
<p>For backup-style copying that preserves metadata and symbolic links:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -a source-directory backup-directory
</code></pre></figure>
<p>The <code>-a</code> option requests archive behavior, preserving metadata as far as supported and permitted.</p>
`,headings:[{id:"theory-5-2-copy-directories",label:"5.2 Copy directories",depth:3}]},"m02/p5/s3":{markdown:"### 5.3 Important `cp` options\n\n| Option     | Purpose                                         |\n| ---------- | ----------------------------------------------- |\n| `-r`, `-R` | Recursive copy                                  |\n| `-a`       | Archive mode                                    |\n| `-i`       | Prompt before overwriting                       |\n| `-n`       | Avoid overwriting existing files                |\n| `-v`       | Verbose output                                  |\n| `-u`       | Copy when source is newer or destination absent |\n| `--backup` | Make backup of overwritten files                |\n\nFor interactive safety:\n\n```bash\ncp -iv config.txt config.backup\n```\n\nFor production scripts, do not rely on interactive confirmation. Use explicit destination checks, controlled paths, and failure handling.\n",html:`<h3 id="theory-5-3-important-cp-options">5.3 Important <code>cp</code> options</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Option</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>-r</code>, <code>-R</code></td>
<td>Recursive copy</td>
</tr>
<tr>
<td><code>-a</code></td>
<td>Archive mode</td>
</tr>
<tr>
<td><code>-i</code></td>
<td>Prompt before overwriting</td>
</tr>
<tr>
<td><code>-n</code></td>
<td>Avoid overwriting existing files</td>
</tr>
<tr>
<td><code>-v</code></td>
<td>Verbose output</td>
</tr>
<tr>
<td><code>-u</code></td>
<td>Copy when source is newer or destination absent</td>
</tr>
<tr>
<td><code>--backup</code></td>
<td>Make backup of overwritten files</td>
</tr>
</tbody></table>
</div>
<p>For interactive safety:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -iv config.txt config.backup
</code></pre></figure>
<p>For production scripts, do not rely on interactive confirmation. Use explicit destination checks, controlled paths, and failure handling.</p>
`,headings:[{id:"theory-5-3-important-cp-options",label:"5.3 Important cp options",depth:3}]},"m02/p5/s4":{markdown:"### 5.4 `cp` vs `rsync`\n\n| Feature                     | `cp`                    | `rsync`   |\n| --------------------------- | ----------------------- | --------- |\n| Simple local copy           | Excellent               | Excellent |\n| Recursive copy              | Yes                     | Yes       |\n| Preserve metadata           | Yes                     | Yes       |\n| Incremental synchronization | Limited                 | Strong    |\n| Remote synchronization      | No native SSH transport | Yes       |\n| Dry-run preview             | Not a general feature   | Yes       |\n\nExample:\n\n```bash\nrsync -av --dry-run /srv/myapp/ /backup/myapp/\n```\n\nAfter verifying the changes:\n\n```bash\nrsync -av /srv/myapp/ /backup/myapp/\n```\n\nA trailing slash on the source directory matters in `rsync`: `/srv/myapp/` means its contents.\n\nBe especially careful with `--delete`, which can remove destination files.\n",html:`<h3 id="theory-5-4-cp-vs-rsync">5.4 <code>cp</code> vs <code>rsync</code></h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Feature</th>
<th><code>cp</code></th>
<th><code>rsync</code></th>
</tr>
</thead>
<tbody><tr>
<td>Simple local copy</td>
<td>Excellent</td>
<td>Excellent</td>
</tr>
<tr>
<td>Recursive copy</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Preserve metadata</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Incremental synchronization</td>
<td>Limited</td>
<td>Strong</td>
</tr>
<tr>
<td>Remote synchronization</td>
<td>No native SSH transport</td>
<td>Yes</td>
</tr>
<tr>
<td>Dry-run preview</td>
<td>Not a general feature</td>
<td>Yes</td>
</tr>
</tbody></table>
</div>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rsync -av --dry-run /srv/myapp/ /backup/myapp/
</code></pre></figure>
<p>After verifying the changes:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rsync -av /srv/myapp/ /backup/myapp/
</code></pre></figure>
<p>A trailing slash on the source directory matters in <code>rsync</code>: <code>/srv/myapp/</code> means its contents.</p>
<p>Be especially careful with <code>--delete</code>, which can remove destination files.</p>
`,headings:[{id:"theory-5-4-cp-vs-rsync",label:"5.4 cp vs rsync",depth:3}]},"m02/p6/s1":{markdown:`## 6. Moving and renaming files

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
`,html:`<h3 id="theory-6-moving-and-renaming-files">6. Moving and renaming files</h3><p>Use <code>mv</code>.</p>
<p>Rename a file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv oldname.txt newname.txt
</code></pre></figure>
<p>Move a file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv app.log /tmp/
</code></pre></figure>
<p>Move a directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv old-project new-project
</code></pre></figure>
<p>Useful options:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv -i source.txt destination.txt
mv -n source.txt destination.txt
mv -v source.txt destination.txt
</code></pre></figure>
<h4 id="theory-how-mv-works-internally">How <code>mv</code> works internally</h4><p>On the same filesystem, a rename is normally implemented using a filesystem rename operation rather than copying file contents.</p>
<p>This can be extremely fast.</p>
<p>Across filesystems, <code>mv</code> generally must copy data and then remove the source.</p>
<p>That operation is not atomic in the same way as a rename within one filesystem.</p>
`,headings:[{id:"theory-6-moving-and-renaming-files",label:"6. Moving and renaming files",depth:2},{id:"theory-how-mv-works-internally",label:"How mv works internally",depth:3}]},"m02/p6/s2":{markdown:`### Production example: atomic configuration replacement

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
`,html:`<h3 id="theory-production-example-atomic-configuration-replacement">Production example: atomic configuration replacement</h3><p>Create a temporary file in the destination directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat &gt; /etc/myapp/config.tmp &lt;&lt;&#39;EOF&#39;
PORT=8000
MODE=production
EOF
</code></pre></figure>
<p>Then, after validating it:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv /etc/myapp/config.tmp /etc/myapp/config
</code></pre></figure>
<p>This illustrates the concept, but writing under <code>/etc</code> requires appropriate privileges. A real deployment should also set ownership and permissions, validate content, and consider durability and concurrent updates.</p>
<p>A rename within the same filesystem provides an atomic namespace replacement, but does not by itself guarantee crash durability.</p>
`,headings:[{id:"theory-production-example-atomic-configuration-replacement",label:"Production example: atomic configuration replacement",depth:3}]},"m02/p7/s1":{markdown:`## 7. Deleting files and directories safely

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
`,html:`<h3 id="theory-7-deleting-files-and-directories-safely">7. Deleting files and directories safely</h3><h4 id="theory-7-1-delete-a-file">7.1 Delete a file</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm file.txt
</code></pre></figure>
<p>Delete multiple files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm file1.txt file2.txt
</code></pre></figure>
<p>Prompt before deletion:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm -i file.txt
</code></pre></figure>
`,headings:[{id:"theory-7-deleting-files-and-directories-safely",label:"7. Deleting files and directories safely",depth:2},{id:"theory-7-1-delete-a-file",label:"7.1 Delete a file",depth:3}]},"m02/p7/s2":{markdown:"### 7.2 Delete an empty directory\n\n```bash\nrmdir empty-directory\n```\n",html:`<h3 id="theory-7-2-delete-an-empty-directory">7.2 Delete an empty directory</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rmdir empty-directory
</code></pre></figure>
`,headings:[{id:"theory-7-2-delete-an-empty-directory",label:"7.2 Delete an empty directory",depth:3}]},"m02/p7/s3":{markdown:`### 7.3 Delete a directory recursively

\`\`\`bash
rm -r directory-name
\`\`\`

Force deletion:

\`\`\`bash
rm -rf directory-name
\`\`\`

**Critical production warning**

\`rm -rf\` can irreversibly remove large amounts of data. Never run it against an unverified path, an untrusted variable, or a critical filesystem location.
`,html:`<h3 id="theory-7-3-delete-a-directory-recursively">7.3 Delete a directory recursively</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm -r directory-name
</code></pre></figure>
<p>Force deletion:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm -rf directory-name
</code></pre></figure>
<p><strong>Critical production warning</strong></p>
<p><code>rm -rf</code> can irreversibly remove large amounts of data. Never run it against an unverified path, an untrusted variable, or a critical filesystem location.</p>
`,headings:[{id:"theory-7-3-delete-a-directory-recursively",label:"7.3 Delete a directory recursively",depth:3}]},"m02/p7/s4":{markdown:`### Safer automation pattern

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
`,html:`<h3 id="theory-safer-automation-pattern">Safer automation pattern</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>#!/usr/bin/env bash
set -euo pipefail

TARGET=&quot;/tmp/myapp-test&quot;

if [[ -d &quot;$TARGET&quot; &amp;&amp; &quot;$TARGET&quot; == &quot;/tmp/myapp-test&quot; ]]; then
    rm -r -- &quot;$TARGET&quot;
fi
</code></pre></figure>
<p>This is a basic demonstration of path validation, not a complete defense against symbolic-link races, mount changes, or concurrent modification.</p>
<p>For high-risk deletion, use a dedicated controlled directory, immutable deployment paths, and appropriate backup/recovery procedures.</p>
`,headings:[{id:"theory-safer-automation-pattern",label:"Safer automation pattern",depth:3}]},"m02/p7/s5":{markdown:`### Why deleting a file may not free disk space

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
`,html:`<h3 id="theory-why-deleting-a-file-may-not-free-disk-space">Why deleting a file may not free disk space</h3><p>A process can keep a deleted file open.</p>
<p>Example:</p>
<ol>
<li>An application opens <code>app.log</code>.</li>
<li>An administrator deletes <code>app.log</code>.</li>
<li>The application still holds the file descriptor.</li>
<li>Disk blocks remain allocated until the final reference is closed.</li>
</ol>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lsof +L1
</code></pre></figure>
<p>This is a common reason disk space remains full after deleting large logs.</p>
<p>The solution may require safely restarting the responsible service or arranging for the process to reopen its log files.</p>
`,headings:[{id:"theory-why-deleting-a-file-may-not-free-disk-space",label:"Why deleting a file may not free disk space",depth:3}]},"m02/p8/s1":{markdown:`## 8. Searching and locating files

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
`,html:`<h3 id="theory-8-searching-and-locating-files">8. Searching and locating files</h3><h4 id="theory-8-1-find">8.1 <code>find</code></h4><p>Search by name:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -name &quot;config.yaml&quot;
</code></pre></figure>
<p>Case-insensitive search:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -iname &quot;*.log&quot;
</code></pre></figure>
<p>Find regular files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -type f
</code></pre></figure>
<p>Find directories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -type d
</code></pre></figure>
<p>Find files larger than 100 MiB:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /var/log -type f -size +100M
</code></pre></figure>
<p>Find files modified more than seven days ago:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /var/log -type f -mtime +7
</code></pre></figure>
<p>Find files owned by a user:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -user deploy
</code></pre></figure>
<p>Find empty files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv -type f -empty
</code></pre></figure>
`,headings:[{id:"theory-8-searching-and-locating-files",label:"8. Searching and locating files",depth:2},{id:"theory-8-1-find",label:"8.1 find",depth:3}]},"m02/p8/s2":{markdown:'### 8.2 `find` with safe actions\n\nPrint matching files first:\n\n```bash\nfind /tmp/myapp-test -type f -name "*.tmp" -print\n```\n\nThen, when verified:\n\n```bash\nfind /tmp/myapp-test -type f -name "*.tmp" -delete\n```\n\n`-delete` is destructive. Avoid changing the expression\'s order without understanding how `find` evaluates predicates.\n',html:`<h3 id="theory-8-2-find-with-safe-actions">8.2 <code>find</code> with safe actions</h3><p>Print matching files first:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /tmp/myapp-test -type f -name &quot;*.tmp&quot; -print
</code></pre></figure>
<p>Then, when verified:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /tmp/myapp-test -type f -name &quot;*.tmp&quot; -delete
</code></pre></figure>
<p><code>-delete</code> is destructive. Avoid changing the expression&#39;s order without understanding how <code>find</code> evaluates predicates.</p>
`,headings:[{id:"theory-8-2-find-with-safe-actions",label:"8.2 find with safe actions",depth:3}]},"m02/p8/s3":{markdown:"### 8.3 `locate`\n\n`locate` searches an index instead of traversing the filesystem live.\n\n```bash\nlocate nginx.conf\n```\n\nIt can be much faster, but results may be stale or incomplete until the index is updated.\n",html:`<h3 id="theory-8-3-locate">8.3 <code>locate</code></h3><p><code>locate</code> searches an index instead of traversing the filesystem live.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>locate nginx.conf
</code></pre></figure>
<p>It can be much faster, but results may be stale or incomplete until the index is updated.</p>
`,headings:[{id:"theory-8-3-locate",label:"8.3 locate",depth:3}]},"m02/p8/s4":{markdown:"### 8.4 `which`, `type`, and `command -v`\n\nFind executable commands:\n\n```bash\ncommand -v python3\ntype python3\nwhich python3\n```\n\nFor shell scripting, `command -v` is generally preferable for checking whether a command is available.\n",html:`<h3 id="theory-8-4-which-type-and-command-v">8.4 <code>which</code>, <code>type</code>, and <code>command -v</code></h3><p>Find executable commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v python3
type python3
which python3
</code></pre></figure>
<p>For shell scripting, <code>command -v</code> is generally preferable for checking whether a command is available.</p>
`,headings:[{id:"theory-8-4-which-type-and-command-v",label:"8.4 which, type, and command -v",depth:3}]},"m02/p9/s1":{markdown:`## 9. Hard links vs symbolic links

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
`,html:`<h3 id="theory-9-hard-links-vs-symbolic-links">9. Hard links vs symbolic links</h3><p>This is one of the most important Linux filesystem concepts.</p>
<h4 id="theory-9-1-hard-links">9.1 Hard links</h4><p>A hard link is another directory entry referencing the same inode.</p>
<p>Create a file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>echo &quot;Production data&quot; &gt; original.txt
</code></pre></figure>
<p>Create a hard link:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ln original.txt hardlink.txt
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -li original.txt hardlink.txt
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>48291 -rw-r--r-- 2 user user 16 original.txt
48291 -rw-r--r-- 2 user user 16 hardlink.txt
</code></pre></figure>
<p>Both names reference inode <code>48291</code>.</p>
<p>Changing the file through either name changes the same underlying file data.</p>
<p>Removing one name does not remove the data while another hard link or open reference remains.</p>
`,headings:[{id:"theory-9-hard-links-vs-symbolic-links",label:"9. Hard links vs symbolic links",depth:2},{id:"theory-9-1-hard-links",label:"9.1 Hard links",depth:3}]},"m02/p9/s2":{markdown:`### 9.2 Symbolic links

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
`,html:`<h3 id="theory-9-2-symbolic-links">9.2 Symbolic links</h3><p>A symbolic link stores a pathname pointing to another filesystem object.</p>
<p>Create:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ln -s original.txt symlink.txt
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -li original.txt symlink.txt
readlink symlink.txt
</code></pre></figure>
<p>A symbolic link has its own inode and contains a target path.</p>
<p>If the target pathname no longer resolves, the symbolic link becomes dangling.</p>
`,headings:[{id:"theory-9-2-symbolic-links",label:"9.2 Symbolic links",depth:3}]},"m02/p9/s3":{markdown:"### Visual comparison\n\n```text\nHard link: two names -> same inode -> data\nSymlink: link inode -> target pathname -> target data\n```\n",html:`<h3 id="theory-visual-comparison">Visual comparison</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Hard link: two names -&gt; same inode -&gt; data
Symlink: link inode -&gt; target pathname -&gt; target data
</code></pre></figure>
`,headings:[{id:"theory-visual-comparison",label:"Visual comparison",depth:3}]},"m02/p9/s4":{markdown:`### 9.3 Comparison

| Feature             | Hard link                    | Symbolic link                      |
| ------------------- | ---------------------------- | ---------------------------------- |
| References          | Same inode                   | Pathname                           |
| Inode number        | Same as target               | Different                          |
| Cross-filesystem    | No                           | Yes                                |
| Directories         | Normally prohibited          | Supported                          |
| Target name removed | Link still accesses data     | Usually becomes dangling           |
| Command             | \`ln\`                         | \`ln -s\`                            |
| Common use          | Multiple names for same file | Configuration and release pointers |
`,html:`<h3 id="theory-9-3-comparison">9.3 Comparison</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Feature</th>
<th>Hard link</th>
<th>Symbolic link</th>
</tr>
</thead>
<tbody><tr>
<td>References</td>
<td>Same inode</td>
<td>Pathname</td>
</tr>
<tr>
<td>Inode number</td>
<td>Same as target</td>
<td>Different</td>
</tr>
<tr>
<td>Cross-filesystem</td>
<td>No</td>
<td>Yes</td>
</tr>
<tr>
<td>Directories</td>
<td>Normally prohibited</td>
<td>Supported</td>
</tr>
<tr>
<td>Target name removed</td>
<td>Link still accesses data</td>
<td>Usually becomes dangling</td>
</tr>
<tr>
<td>Command</td>
<td><code>ln</code></td>
<td><code>ln -s</code></td>
</tr>
<tr>
<td>Common use</td>
<td>Multiple names for same file</td>
<td>Configuration and release pointers</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-9-3-comparison",label:"9.3 Comparison",depth:3}]},"m02/p9/s5":{markdown:`### 9.4 Real-world DevOps example: release symlinks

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
`,html:`<h3 id="theory-9-4-real-world-devops-example-release-symlinks">9.4 Real-world DevOps example: release symlinks</h3><p>A common deployment layout:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/srv/myapp/
├── releases/
│   ├── release-001/
│   ├── release-002/
│   └── release-003/
└── current -&gt; releases/release-003
</code></pre></figure>
<p>The application service references:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/srv/myapp/current
</code></pre></figure>
<p>To prepare a new release, create a temporary symlink in the same directory and rename it over the existing link:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd /srv/myapp

ln -s releases/release-003 current.next
mv -Tf current.next current
</code></pre></figure>
<p>The <code>mv -T</code> option is GNU-specific.</p>
<p>This allows an atomic replacement of the symlink on the same filesystem.</p>
<p>However, it does not automatically restart running processes, switch already-open files, or guarantee application-level zero downtime. A deployment system must also handle health checks, database compatibility, and rollback.</p>
`,headings:[{id:"theory-9-4-real-world-devops-example-release-symlinks",label:"9.4 Real-world DevOps example: release symlinks",depth:3}]},"m02/p10/s1":{markdown:`## 10. File attributes: \`chattr\` and \`lsattr\`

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
`,html:`<h3 id="theory-10-file-attributes-chattr-and-lsattr">10. File attributes: <code>chattr</code> and <code>lsattr</code></h3><p>Linux filesystem attributes are additional flags supported by some filesystems.</p>
<p>They are different from ordinary Unix permission bits.</p>
<h4 id="theory-10-1-inspect-file-attributes">10.1 Inspect file attributes</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsattr file.txt
</code></pre></figure>
<p>Example output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>--------------e------- file.txt
</code></pre></figure>
<p>The <code>e</code> attribute commonly indicates extent-based storage on ext4.</p>
<p>Actual flags depend on filesystem support.</p>
`,headings:[{id:"theory-10-file-attributes-chattr-and-lsattr",label:"10. File attributes: chattr and lsattr",depth:2},{id:"theory-10-1-inspect-file-attributes",label:"10.1 Inspect file attributes",depth:3}]},"m02/p10/s2":{markdown:`### 10.2 Immutable attribute (\`+i\`)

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
`,html:`<h3 id="theory-10-2-immutable-attribute-i">10.2 Immutable attribute (<code>+i</code>)</h3><p>On a supporting filesystem:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chattr +i important.conf
</code></pre></figure>
<p>The immutable flag prevents ordinary modification, deletion, renaming, and many metadata changes while the flag is active.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsattr important.conf
</code></pre></figure>
<p>Remove:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chattr -i important.conf
</code></pre></figure>
<p><strong>Important:</strong> Immutable does not mean cryptographically protected or permanently undeletable. An appropriately privileged administrator may be able to remove the flag, and support varies across filesystems and environments.</p>
`,headings:[{id:"theory-10-2-immutable-attribute-i",label:"10.2 Immutable attribute (+i)",depth:3}]},"m02/p10/s3":{markdown:`### 10.3 Append-only attribute (\`+a\`)

\`\`\`bash
sudo chattr +a audit.log
\`\`\`

This restricts normal modifications to appending data, subject to filesystem support and privilege rules.

Remove:

\`\`\`bash
sudo chattr -a audit.log
\`\`\`

Append-only attributes can be useful as an additional control for some log files, but they are not a substitute for centralized, tamper-resistant log storage.
`,html:`<h3 id="theory-10-3-append-only-attribute-a">10.3 Append-only attribute (<code>+a</code>)</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chattr +a audit.log
</code></pre></figure>
<p>This restricts normal modifications to appending data, subject to filesystem support and privilege rules.</p>
<p>Remove:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chattr -a audit.log
</code></pre></figure>
<p>Append-only attributes can be useful as an additional control for some log files, but they are not a substitute for centralized, tamper-resistant log storage.</p>
`,headings:[{id:"theory-10-3-append-only-attribute-a",label:"10.3 Append-only attribute (+a)",depth:3}]},"m02/p10/s4":{markdown:`### 10.4 Other attributes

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
`,html:`<h3 id="theory-10-4-other-attributes">10.4 Other attributes</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Attribute</th>
<th>Typical meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>i</code></td>
<td>Immutable</td>
</tr>
<tr>
<td><code>a</code></td>
<td>Append-only</td>
</tr>
<tr>
<td><code>A</code></td>
<td>Do not update access time</td>
</tr>
<tr>
<td><code>d</code></td>
<td>Exclude from some dump backups</td>
</tr>
<tr>
<td><code>e</code></td>
<td>Extents used</td>
</tr>
<tr>
<td><code>C</code></td>
<td>Disable copy-on-write on supported filesystems</td>
</tr>
</tbody></table>
</div>
<p>Not every flag is supported by every filesystem.</p>
<p>Check the filesystem:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -T important.conf
</code></pre></figure>
<p>Then test attributes in an isolated environment before applying them to production files.</p>
`,headings:[{id:"theory-10-4-other-attributes",label:"10.4 Other attributes",depth:3}]},"m02/p10/s5":{markdown:`### Troubleshooting: \`Operation not permitted\`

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
`,html:`<h3 id="theory-troubleshooting-operation-not-permitted">Troubleshooting: <code>Operation not permitted</code></h3><p>If <code>chattr +i</code> fails, possible reasons include:</p>
<ul>
<li>Filesystem does not support the flag.</li>
<li>Insufficient privileges or capabilities.</li>
<li>Read-only filesystem.</li>
<li>Container restrictions.</li>
<li>Filesystem-specific limitations.</li>
</ul>
<p>Investigate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -T important.conf
lsattr important.conf
id
</code></pre></figure>
<p>Do not assume <code>sudo</code> guarantees that a flag can be changed in every container or mounted filesystem.</p>
`,headings:[{id:"theory-troubleshooting-operation-not-permitted",label:"Troubleshooting: Operation not permitted",depth:3}]},"m02/p11/s1":{markdown:"## 11. Filesystem Hierarchy Standard (FHS)\n\nThe Filesystem Hierarchy Standard describes conventional locations for system files and directories on Unix-like systems.\n\nNot every Linux distribution follows every detail identically. Modern systems also use merged `/usr` layouts and distribution-specific conventions.\n\n### 11.1 Important directories\n\n| Directory    | Purpose                                                       | DevOps example               |\n| ------------ | ------------------------------------------------------------- | ---------------------------- |\n| `/`          | Root of the directory tree                                    | All mounted paths            |\n| `/bin`       | Essential user commands, often linked into `/usr/bin`         | `ls`, `cp`                   |\n| `/sbin`      | System administration commands, often linked into `/usr/sbin` | `fsck`, `ip` on some systems |\n| `/etc`       | Host-specific configuration                                   | `ssh/sshd_config`            |\n| `/home`      | Regular users' home directories                               | `/home/deploy`               |\n| `/root`      | Root user's home directory                                    | Root administration files    |\n| `/var`       | Variable application/system data                              | Logs, caches                 |\n| `/var/log`   | Log files                                                     | Application logs             |\n| `/var/lib`   | Persistent variable state                                     | Database or service state    |\n| `/var/cache` | Cached application data                                       | Package caches               |\n| `/tmp`       | Temporary files                                               | Short-lived working files    |\n| `/var/tmp`   | Temporary files often retained longer than `/tmp`             | Larger temporary jobs        |\n| `/usr`       | Installed programs, libraries, shared data                    | `/usr/bin/python3`           |\n| `/usr/local` | Locally installed administrator-managed software              | Custom tools                 |\n| `/opt`       | Add-on software packages                                      | Vendor applications          |\n| `/srv`       | Data served by system services                                | Application content          |\n| `/boot`      | Bootloader/kernel-related files                               | Kernel images                |\n| `/dev`       | Device nodes                                                  | `/dev/null`, disks           |\n| `/proc`      | Virtual process/kernel information                            | `/proc/cpuinfo`              |\n| `/sys`       | Kernel device and subsystem interface                         | `/sys/class/net`             |\n| `/run`       | Runtime state, commonly tmpfs                                 | PID files, sockets           |\n| `/mnt`       | Temporary mount point                                         | Mounted recovery disk        |\n| `/media`     | Removable-media mount points                                  | USB drives                   |\n",html:`<h3 id="theory-11-filesystem-hierarchy-standard-fhs">11. Filesystem Hierarchy Standard (FHS)</h3><p>The Filesystem Hierarchy Standard describes conventional locations for system files and directories on Unix-like systems.</p>
<p>Not every Linux distribution follows every detail identically. Modern systems also use merged <code>/usr</code> layouts and distribution-specific conventions.</p>
<h4 id="theory-11-1-important-directories">11.1 Important directories</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Directory</th>
<th>Purpose</th>
<th>DevOps example</th>
</tr>
</thead>
<tbody><tr>
<td><code>/</code></td>
<td>Root of the directory tree</td>
<td>All mounted paths</td>
</tr>
<tr>
<td><code>/bin</code></td>
<td>Essential user commands, often linked into <code>/usr/bin</code></td>
<td><code>ls</code>, <code>cp</code></td>
</tr>
<tr>
<td><code>/sbin</code></td>
<td>System administration commands, often linked into <code>/usr/sbin</code></td>
<td><code>fsck</code>, <code>ip</code> on some systems</td>
</tr>
<tr>
<td><code>/etc</code></td>
<td>Host-specific configuration</td>
<td><code>ssh/sshd_config</code></td>
</tr>
<tr>
<td><code>/home</code></td>
<td>Regular users&#39; home directories</td>
<td><code>/home/deploy</code></td>
</tr>
<tr>
<td><code>/root</code></td>
<td>Root user&#39;s home directory</td>
<td>Root administration files</td>
</tr>
<tr>
<td><code>/var</code></td>
<td>Variable application/system data</td>
<td>Logs, caches</td>
</tr>
<tr>
<td><code>/var/log</code></td>
<td>Log files</td>
<td>Application logs</td>
</tr>
<tr>
<td><code>/var/lib</code></td>
<td>Persistent variable state</td>
<td>Database or service state</td>
</tr>
<tr>
<td><code>/var/cache</code></td>
<td>Cached application data</td>
<td>Package caches</td>
</tr>
<tr>
<td><code>/tmp</code></td>
<td>Temporary files</td>
<td>Short-lived working files</td>
</tr>
<tr>
<td><code>/var/tmp</code></td>
<td>Temporary files often retained longer than <code>/tmp</code></td>
<td>Larger temporary jobs</td>
</tr>
<tr>
<td><code>/usr</code></td>
<td>Installed programs, libraries, shared data</td>
<td><code>/usr/bin/python3</code></td>
</tr>
<tr>
<td><code>/usr/local</code></td>
<td>Locally installed administrator-managed software</td>
<td>Custom tools</td>
</tr>
<tr>
<td><code>/opt</code></td>
<td>Add-on software packages</td>
<td>Vendor applications</td>
</tr>
<tr>
<td><code>/srv</code></td>
<td>Data served by system services</td>
<td>Application content</td>
</tr>
<tr>
<td><code>/boot</code></td>
<td>Bootloader/kernel-related files</td>
<td>Kernel images</td>
</tr>
<tr>
<td><code>/dev</code></td>
<td>Device nodes</td>
<td><code>/dev/null</code>, disks</td>
</tr>
<tr>
<td><code>/proc</code></td>
<td>Virtual process/kernel information</td>
<td><code>/proc/cpuinfo</code></td>
</tr>
<tr>
<td><code>/sys</code></td>
<td>Kernel device and subsystem interface</td>
<td><code>/sys/class/net</code></td>
</tr>
<tr>
<td><code>/run</code></td>
<td>Runtime state, commonly tmpfs</td>
<td>PID files, sockets</td>
</tr>
<tr>
<td><code>/mnt</code></td>
<td>Temporary mount point</td>
<td>Mounted recovery disk</td>
</tr>
<tr>
<td><code>/media</code></td>
<td>Removable-media mount points</td>
<td>USB drives</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-11-filesystem-hierarchy-standard-fhs",label:"11. Filesystem Hierarchy Standard (FHS)",depth:2},{id:"theory-11-1-important-directories",label:"11.1 Important directories",depth:3}]},"m02/p11/s2":{markdown:"### 11.2 `/etc` vs `/var` vs `/usr` vs `/opt`\n\nA useful mental model:\n\n- `/etc`: Configuration.\n- `/var`: Changing state, logs, caches, databases.\n- `/usr`: Installed operating-system software and shared resources.\n- `/opt`: Optional or vendor-provided software.\n\nFor a custom application, a practical layout might be:\n\n```text\n/opt/myapp/              Application code\n/etc/myapp/              Configuration\n/var/lib/myapp/          Persistent application data\n/var/log/myapp/          Application logs, if file logging is used\n/run/myapp/              Runtime sockets or PID files\n```\n\nThis layout helps separate code, configuration, persistent state, and runtime files.\n",html:`<h3 id="theory-11-2-etc-vs-var-vs-usr-vs-opt">11.2 <code>/etc</code> vs <code>/var</code> vs <code>/usr</code> vs <code>/opt</code></h3><p>A useful mental model:</p>
<ul>
<li><code>/etc</code>: Configuration.</li>
<li><code>/var</code>: Changing state, logs, caches, databases.</li>
<li><code>/usr</code>: Installed operating-system software and shared resources.</li>
<li><code>/opt</code>: Optional or vendor-provided software.</li>
</ul>
<p>For a custom application, a practical layout might be:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/opt/myapp/              Application code
/etc/myapp/              Configuration
/var/lib/myapp/          Persistent application data
/var/log/myapp/          Application logs, if file logging is used
/run/myapp/              Runtime sockets or PID files
</code></pre></figure>
<p>This layout helps separate code, configuration, persistent state, and runtime files.</p>
`,headings:[{id:"theory-11-2-etc-vs-var-vs-usr-vs-opt",label:"11.2 /etc vs /var vs /usr vs /opt",depth:3}]},"m02/p11/s3":{markdown:`### 11.3 Important virtual filesystems

\`/proc\` and \`/sys\` are not ordinary persistent disk directories.

For example:

\`\`\`bash
cat /proc/meminfo
cat /proc/cpuinfo
ls /sys/class/net
\`\`\`

These paths expose kernel information and controls.

Some entries are writable and can change kernel behavior. Treat them as system interfaces, not ordinary text files.
`,html:`<h3 id="theory-11-3-important-virtual-filesystems">11.3 Important virtual filesystems</h3><p><code>/proc</code> and <code>/sys</code> are not ordinary persistent disk directories.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/meminfo
cat /proc/cpuinfo
ls /sys/class/net
</code></pre></figure>
<p>These paths expose kernel information and controls.</p>
<p>Some entries are writable and can change kernel behavior. Treat them as system interfaces, not ordinary text files.</p>
`,headings:[{id:"theory-11-3-important-virtual-filesystems",label:"11.3 Important virtual filesystems",depth:3}]},"m02/p12/s1":{markdown:`## 12. File metadata and timestamps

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
`,html:`<h3 id="theory-12-file-metadata-and-timestamps">12. File metadata and timestamps</h3><p>Linux commonly exposes three primary timestamps:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Timestamp</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>atime</td>
<td>Last access time</td>
</tr>
<tr>
<td>mtime</td>
<td>Last content modification time</td>
</tr>
<tr>
<td>ctime</td>
<td>Last inode status change time</td>
</tr>
</tbody></table>
</div>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat file.txt
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Access: 2026-11-13 20:00:00
Modify: 2026-11-13 19:55:00
Change: 2026-11-13 19:56:00
</code></pre></figure>
<p><strong>Important:</strong> <code>ctime</code> is not creation time. It is the time of the last inode status change.</p>
<p>Some filesystems also expose a birth or creation timestamp, but it is not universally available.</p>
<p>Update timestamps:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch file.txt
</code></pre></figure>
<p>Set a particular modification timestamp:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch -t 202611132000 file.txt
</code></pre></figure>
<p>Access time updates may be affected by mount options such as <code>relatime</code> and <code>noatime</code>.</p>
`,headings:[{id:"theory-12-file-metadata-and-timestamps",label:"12. File metadata and timestamps",depth:2}]},"m02/p13/s1":{markdown:`## 13. Production troubleshooting scenarios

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
`,html:`<h3 id="theory-13-production-troubleshooting-scenarios">13. Production troubleshooting scenarios</h3><h4 id="theory-scenario-1-application-fails-because-a-directory-is-missing">Scenario 1: Application fails because a directory is missing</h4><p>Error:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>No such file or directory: /var/lib/myapp/uploads
</code></pre></figure>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /var/lib/myapp
namei -l /var/lib/myapp/uploads
</code></pre></figure>
<p>Fix, after verifying the intended ownership:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d -m 750 -o myapp -g myapp /var/lib/myapp/uploads
</code></pre></figure>
<p>Prevent recurrence by creating required directories through Ansible, Terraform provisioning workflows, package installation, or systemd directory-management directives.</p>
`,headings:[{id:"theory-13-production-troubleshooting-scenarios",label:"13. Production troubleshooting scenarios",depth:2},{id:"theory-scenario-1-application-fails-because-a-directory-is-missing",label:"Scenario 1: Application fails because a directory is missing",depth:3}]},"m02/p13/s2":{markdown:`### Scenario 2: \`rm\` fails despite root privileges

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
`,html:`<h3 id="theory-scenario-2-rm-fails-despite-root-privileges">Scenario 2: <code>rm</code> fails despite root privileges</h3><p>Error:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Operation not permitted
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsattr important.conf
findmnt -T important.conf
</code></pre></figure>
<p>Possible causes include immutable attributes, filesystem restrictions, or missing capabilities.</p>
`,headings:[{id:"theory-scenario-2-rm-fails-despite-root-privileges",label:"Scenario 2: rm fails despite root privileges",depth:3}]},"m02/p13/s3":{markdown:`### Scenario 3: A symbolic link points to a missing target

\`\`\`bash
ls -l /srv/myapp/current
readlink /srv/myapp/current
readlink -f /srv/myapp/current
\`\`\`

A dangling symlink can cause application startup failures.

Fix the target or replace the link with a verified release path.
`,html:`<h3 id="theory-scenario-3-a-symbolic-link-points-to-a-missing-target">Scenario 3: A symbolic link points to a missing target</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /srv/myapp/current
readlink /srv/myapp/current
readlink -f /srv/myapp/current
</code></pre></figure>
<p>A dangling symlink can cause application startup failures.</p>
<p>Fix the target or replace the link with a verified release path.</p>
`,headings:[{id:"theory-scenario-3-a-symbolic-link-points-to-a-missing-target",label:"Scenario 3: A symbolic link points to a missing target",depth:3}]},"m02/p13/s4":{markdown:`### Scenario 4: Disk is full but \`du\` does not explain usage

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
`,html:`<h3 id="theory-scenario-4-disk-is-full-but-du-does-not-explain-usage">Scenario 4: Disk is full but <code>du</code> does not explain usage</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h
sudo du -xhd1 /var
sudo lsof +L1
</code></pre></figure>
<p>Possible causes include deleted-but-open files, reserved filesystem blocks, or data hidden under mount points.</p>
<p>Also check inode exhaustion:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -i
</code></pre></figure>
<p>A filesystem can run out of available inodes even when free disk capacity remains.</p>
`,headings:[{id:"theory-scenario-4-disk-is-full-but-du-does-not-explain-usage",label:"Scenario 4: Disk is full but du does not explain usage",depth:3}]},"m02/p13/s5":{markdown:`### Scenario 5: Copying files changes application permissions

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
`,html:`<h3 id="theory-scenario-5-copying-files-changes-application-permissions">Scenario 5: Copying files changes application permissions</h3><p>A deployment uses:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -r source/ destination/
</code></pre></figure>
<p>and unexpectedly changes metadata or ownership behavior.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat destination/file
getfacl destination/file
</code></pre></figure>
<p>Use an appropriate archive-preserving copy strategy when metadata preservation is required, and explicitly assign runtime ownership after deployment.</p>
`,headings:[{id:"theory-scenario-5-copying-files-changes-application-permissions",label:"Scenario 5: Copying files changes application permissions",depth:3}]},"m02/p14/s1":{markdown:`## 14. Hands-on practical labs

**Lab completion tracker**

Use the six labs below as your practical checklist.

### Lab 1 · File and directory operations

- Create a Linux practice workspace under your home directory

- Create nested directories using mkdir -p

- Create files using touch, echo and heredocs

- Inspect files using ls, stat and file

- Copy, rename and move test files

- Delete only the designated test files
`,html:`<h3 id="theory-14-hands-on-practical-labs">14. Hands-on practical labs</h3><p><strong>Lab completion tracker</strong></p>
<p>Use the six labs below as your practical checklist.</p>
<h4 id="theory-lab-1-file-and-directory-operations">Lab 1 · File and directory operations</h4><ul>
<li><p>Create a Linux practice workspace under your home directory</p>
</li>
<li><p>Create nested directories using mkdir -p</p>
</li>
<li><p>Create files using touch, echo and heredocs</p>
</li>
<li><p>Inspect files using ls, stat and file</p>
</li>
<li><p>Copy, rename and move test files</p>
</li>
<li><p>Delete only the designated test files</p>
</li>
</ul>
`,headings:[{id:"theory-14-hands-on-practical-labs",label:"14. Hands-on practical labs",depth:2},{id:"theory-lab-1-file-and-directory-operations",label:"Lab 1 · File and directory operations",depth:3}]},"m02/p14/s2":{markdown:`### Lab 2 · Hard links and symbolic links

- Create a source file

- Create a hard link and compare inode numbers

- Create a symbolic link and inspect its target

- Modify the source and verify both links

- Remove the original pathname and observe behavior

- Explain why the hard link survives
`,html:`<h3 id="theory-lab-2-hard-links-and-symbolic-links">Lab 2 · Hard links and symbolic links</h3><ul>
<li><p>Create a source file</p>
</li>
<li><p>Create a hard link and compare inode numbers</p>
</li>
<li><p>Create a symbolic link and inspect its target</p>
</li>
<li><p>Modify the source and verify both links</p>
</li>
<li><p>Remove the original pathname and observe behavior</p>
</li>
<li><p>Explain why the hard link survives</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-hard-links-and-symbolic-links",label:"Lab 2 · Hard links and symbolic links",depth:3}]},"m02/p14/s3":{markdown:`### Lab 3 · File attributes

- Identify the filesystem using findmnt

- Create a disposable configuration file

- Inspect attributes using lsattr

- Test immutable behavior if supported

- Remove the immutable attribute

- Test append-only behavior if supported
`,html:`<h3 id="theory-lab-3-file-attributes">Lab 3 · File attributes</h3><ul>
<li><p>Identify the filesystem using findmnt</p>
</li>
<li><p>Create a disposable configuration file</p>
</li>
<li><p>Inspect attributes using lsattr</p>
</li>
<li><p>Test immutable behavior if supported</p>
</li>
<li><p>Remove the immutable attribute</p>
</li>
<li><p>Test append-only behavior if supported</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-file-attributes",label:"Lab 3 · File attributes",depth:3}]},"m02/p14/s4":{markdown:`### Lab 4 · FHS exploration

- Inspect /etc, /var, /usr and /opt

- Locate SSH server configuration

- Locate application and system logs

- Inspect /proc and /sys

- Find the executable path of python3

- Document appropriate locations for application code, config and data
`,html:`<h3 id="theory-lab-4-fhs-exploration">Lab 4 · FHS exploration</h3><ul>
<li><p>Inspect /etc, /var, /usr and /opt</p>
</li>
<li><p>Locate SSH server configuration</p>
</li>
<li><p>Locate application and system logs</p>
</li>
<li><p>Inspect /proc and /sys</p>
</li>
<li><p>Find the executable path of python3</p>
</li>
<li><p>Document appropriate locations for application code, config and data</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-fhs-exploration",label:"Lab 4 · FHS exploration",depth:3}]},"m02/p14/s5":{markdown:`### Lab 5 · Production deployment structure

- Create an isolated application release directory

- Create two release versions

- Create a current symbolic link

- Switch current to the new release

- Verify the target and simulate rollback

- Explain atomic rename limitations
`,html:`<h3 id="theory-lab-5-production-deployment-structure">Lab 5 · Production deployment structure</h3><ul>
<li><p>Create an isolated application release directory</p>
</li>
<li><p>Create two release versions</p>
</li>
<li><p>Create a current symbolic link</p>
</li>
<li><p>Switch current to the new release</p>
</li>
<li><p>Verify the target and simulate rollback</p>
</li>
<li><p>Explain atomic rename limitations</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-production-deployment-structure",label:"Lab 5 · Production deployment structure",depth:3}]},"m02/p14/s6":{markdown:`### Lab 6 · Troubleshooting

- Create a deliberately dangling symbolic link

- Diagnose it with readlink and ls

- Create a missing-directory failure

- Repair it safely

- Inspect disk and inode utilization

- Document root cause and prevention

 
`,html:`<h3 id="theory-lab-6-troubleshooting">Lab 6 · Troubleshooting</h3><ul>
<li><p>Create a deliberately dangling symbolic link</p>
</li>
<li><p>Diagnose it with readlink and ls</p>
</li>
<li><p>Create a missing-directory failure</p>
</li>
<li><p>Repair it safely</p>
</li>
<li><p>Inspect disk and inode utilization</p>
</li>
<li><p>Document root cause and prevention</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-troubleshooting",label:"Lab 6 · Troubleshooting",depth:3}]},"m02/p15/s1":{markdown:`## 15. Interview questions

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
`,html:`<h3 id="theory-15-interview-questions">15. Interview questions</h3><p>Try answering each question before checking your notes.</p>
<ul>
<li><p>What is the difference between a file and an inode?</p>
</li>
<li><p>What is the difference between cp -r and cp -a?</p>
</li>
<li><p>Why is mv fast on the same filesystem?</p>
</li>
<li><p>Can hard links cross filesystems?</p>
</li>
<li><p>What happens when the target of a symlink is deleted?</p>
</li>
<li><p>Why might deleting a large log file not free space?</p>
</li>
<li><p>What does chattr +i do?</p>
</li>
<li><p>What is the difference between /etc and /var?</p>
</li>
<li><p>What is the difference between mtime and ctime?</p>
</li>
<li><p>Why can a filesystem be full when df -h shows free space?</p>
</li>
<li><p>How do you safely deploy using symlinks?</p>
</li>
<li><p>Why use absolute paths in deployment scripts?</p>
</li>
</ul>
`,headings:[{id:"theory-15-interview-questions",label:"15. Interview questions",depth:2}]},"m02/p16/s1":{markdown:"## 16. Essential command reference\n\n| Command    | Purpose                                |\n| ---------- | -------------------------------------- |\n| `pwd`      | Print working directory                |\n| `cd`       | Change directory                       |\n| `ls`       | List directory contents                |\n| `mkdir`    | Create directory                       |\n| `rmdir`    | Remove empty directory                 |\n| `touch`    | Create file or update timestamps       |\n| `cat`      | Display or concatenate files           |\n| `less`     | Read files interactively               |\n| `head`     | Read beginning of file                 |\n| `tail`     | Read end of file                       |\n| `cp`       | Copy files/directories                 |\n| `mv`       | Move or rename                         |\n| `rm`       | Remove files/directories               |\n| `ln`       | Create hard links                      |\n| `ln -s`    | Create symbolic links                  |\n| `readlink` | Read symbolic link target              |\n| `stat`     | Inspect metadata                       |\n| `file`     | Identify file type                     |\n| `find`     | Search filesystem                      |\n| `locate`   | Search indexed filenames               |\n| `du`       | Estimate directory/file usage          |\n| `df`       | Show filesystem capacity               |\n| `lsattr`   | Inspect filesystem attributes          |\n| `chattr`   | Modify supported filesystem attributes |\n| `findmnt`  | Inspect mounts                         |\n| `namei`    | Resolve path components                |\n| `rsync`    | Synchronize files and directories      |\n| `getfacl`  | Inspect ACLs                           |\n",html:`<h3 id="theory-16-essential-command-reference">16. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>pwd</code></td>
<td>Print working directory</td>
</tr>
<tr>
<td><code>cd</code></td>
<td>Change directory</td>
</tr>
<tr>
<td><code>ls</code></td>
<td>List directory contents</td>
</tr>
<tr>
<td><code>mkdir</code></td>
<td>Create directory</td>
</tr>
<tr>
<td><code>rmdir</code></td>
<td>Remove empty directory</td>
</tr>
<tr>
<td><code>touch</code></td>
<td>Create file or update timestamps</td>
</tr>
<tr>
<td><code>cat</code></td>
<td>Display or concatenate files</td>
</tr>
<tr>
<td><code>less</code></td>
<td>Read files interactively</td>
</tr>
<tr>
<td><code>head</code></td>
<td>Read beginning of file</td>
</tr>
<tr>
<td><code>tail</code></td>
<td>Read end of file</td>
</tr>
<tr>
<td><code>cp</code></td>
<td>Copy files/directories</td>
</tr>
<tr>
<td><code>mv</code></td>
<td>Move or rename</td>
</tr>
<tr>
<td><code>rm</code></td>
<td>Remove files/directories</td>
</tr>
<tr>
<td><code>ln</code></td>
<td>Create hard links</td>
</tr>
<tr>
<td><code>ln -s</code></td>
<td>Create symbolic links</td>
</tr>
<tr>
<td><code>readlink</code></td>
<td>Read symbolic link target</td>
</tr>
<tr>
<td><code>stat</code></td>
<td>Inspect metadata</td>
</tr>
<tr>
<td><code>file</code></td>
<td>Identify file type</td>
</tr>
<tr>
<td><code>find</code></td>
<td>Search filesystem</td>
</tr>
<tr>
<td><code>locate</code></td>
<td>Search indexed filenames</td>
</tr>
<tr>
<td><code>du</code></td>
<td>Estimate directory/file usage</td>
</tr>
<tr>
<td><code>df</code></td>
<td>Show filesystem capacity</td>
</tr>
<tr>
<td><code>lsattr</code></td>
<td>Inspect filesystem attributes</td>
</tr>
<tr>
<td><code>chattr</code></td>
<td>Modify supported filesystem attributes</td>
</tr>
<tr>
<td><code>findmnt</code></td>
<td>Inspect mounts</td>
</tr>
<tr>
<td><code>namei</code></td>
<td>Resolve path components</td>
</tr>
<tr>
<td><code>rsync</code></td>
<td>Synchronize files and directories</td>
</tr>
<tr>
<td><code>getfacl</code></td>
<td>Inspect ACLs</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-16-essential-command-reference",label:"16. Essential command reference",depth:2}]},"m02/p17/s1":{markdown:"## 17. Production readiness checklist\n\nYou should be able to:\n\n- Create, copy, move, rename, and delete files safely.\n- Explain absolute and relative paths.\n- Understand inodes and directory entries.\n- Distinguish hard links from symbolic links.\n- Inspect file types, sizes, timestamps, and metadata.\n- Use `find` to locate files based on conditions.\n- Explain and safely use filesystem attributes.\n- Understand the purpose of major FHS directories.\n- Design an application directory layout separating code, configuration, logs, and persistent data.\n- Troubleshoot dangling links, missing directories, disk-space problems, and deleted-but-open files.\n- Build a versioned deployment structure with a rollback strategy.\n\n**Final project:** Create a production-style Linux application directory structure with versioned releases, a `current` symbolic link, separate configuration and data directories, and a safe rollback demonstration. Verify each step using `stat`, `readlink`, `findmnt`, and `ls`.\n\nThe next module is **Linux File Permission Management**, covering `chmod`, `chown`, `chgrp`, `umask`, ACLs, setuid, setgid, sticky bits, permission evaluation, and real production security scenarios.\n",html:`<h3 id="theory-17-production-readiness-checklist">17. Production readiness checklist</h3><p>You should be able to:</p>
<ul>
<li>Create, copy, move, rename, and delete files safely.</li>
<li>Explain absolute and relative paths.</li>
<li>Understand inodes and directory entries.</li>
<li>Distinguish hard links from symbolic links.</li>
<li>Inspect file types, sizes, timestamps, and metadata.</li>
<li>Use <code>find</code> to locate files based on conditions.</li>
<li>Explain and safely use filesystem attributes.</li>
<li>Understand the purpose of major FHS directories.</li>
<li>Design an application directory layout separating code, configuration, logs, and persistent data.</li>
<li>Troubleshoot dangling links, missing directories, disk-space problems, and deleted-but-open files.</li>
<li>Build a versioned deployment structure with a rollback strategy.</li>
</ul>
<p><strong>Final project:</strong> Create a production-style Linux application directory structure with versioned releases, a <code>current</code> symbolic link, separate configuration and data directories, and a safe rollback demonstration. Verify each step using <code>stat</code>, <code>readlink</code>, <code>findmnt</code>, and <code>ls</code>.</p>
<p>The next module is <strong>Linux File Permission Management</strong>, covering <code>chmod</code>, <code>chown</code>, <code>chgrp</code>, <code>umask</code>, ACLs, setuid, setgid, sticky bits, permission evaluation, and real production security scenarios.</p>
`,headings:[{id:"theory-17-production-readiness-checklist",label:"17. Production readiness checklist",depth:2}]}},t=[{id:"l_2_guide",routes:["m02/overview/s1","m02/p1/s1","m02/p1/s2","m02/p2/s1","m02/p3/s1","m02/p3/s2","m02/p3/s3","m02/p3/s4","m02/p4/s1","m02/p5/s1","m02/p5/s2","m02/p5/s3","m02/p5/s4","m02/p6/s1","m02/p6/s2","m02/p7/s1","m02/p7/s2","m02/p7/s3","m02/p7/s4","m02/p7/s5","m02/p8/s1","m02/p8/s2","m02/p8/s3","m02/p8/s4","m02/p9/s1","m02/p9/s2","m02/p9/s3","m02/p9/s4","m02/p9/s5","m02/p10/s1","m02/p10/s2","m02/p10/s3","m02/p10/s4","m02/p10/s5","m02/p11/s1","m02/p11/s2","m02/p11/s3","m02/p12/s1","m02/p13/s1","m02/p13/s2","m02/p13/s3","m02/p13/s4","m02/p13/s5","m02/p14/s1","m02/p14/s2","m02/p14/s3","m02/p14/s4","m02/p14/s5","m02/p14/s6","m02/p15/s1","m02/p16/s1","m02/p17/s1"],characters:31728}],n={pages:e,sources:t};export{n as default,e as pages,t as sources};

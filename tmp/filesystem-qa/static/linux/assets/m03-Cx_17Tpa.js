const e={"m03/overview/s1":{markdown:`# Linux Administration Masterclass — Module 3: File Permission Management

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
`,html:`<h3 id="theory-linux-administration-masterclass-module-3-file-permission-management">Linux Administration Masterclass — Module 3: File Permission Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps</p>
<p>Linux File Permission Management controls <strong>who can read, modify, execute, or access files and directories</strong>. It is one of the most important security foundations for DevOps, Cloud Engineering, Linux Administration, and SRE.</p>
<p>In real production environments, incorrect permissions can cause application failures, SSH authentication errors, CI/CD deployment failures, data leaks, and privilege escalation vulnerabilities.</p>
<p>This module covers the five topics you requested — <code>chmod</code>, <code>chown</code>, <code>chgrp</code>, <code>umask</code>, and ACLs — along with special permissions, internal Linux access checks, troubleshooting, production use cases, labs, and interview preparation.</p>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li>Linux permission fundamentals</li>
<li>Read, write, and execute permissions</li>
<li>File permissions vs directory permissions</li>
<li>Numeric and symbolic permission notation</li>
<li>chmod — changing permissions</li>
<li>chown — changing ownership</li>
<li>chgrp — changing group ownership</li>
<li>umask — default permission restrictions</li>
<li>ACLs — advanced access control</li>
<li>Special permissions: SUID, SGID, sticky bit</li>
<li>How Linux evaluates permissions internally</li>
<li>Security best practices for production</li>
<li>DevOps and cloud use cases</li>
<li>Troubleshooting permission errors</li>
<li>Hands-on labs and interview questions</li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-3-file-permission-management",label:"Linux Administration Masterclass — Module 3: File Permission Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m03/p1/s1":{markdown:`## 1. Linux file permission fundamentals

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
`,html:`<h3 id="theory-1-linux-file-permission-fundamentals">1. Linux file permission fundamentals</h3><p>Linux is a multi-user operating system. Multiple users, applications, and services may operate on the same machine.</p>
<p>The operating system must prevent unauthorized access to files and directories.</p>
<p>Traditional Linux discretionary access control uses three permission classes:</p>
<ul>
<li><strong>User (u):</strong> The owner of the file.</li>
<li><strong>Group (g):</strong> The group associated with the file.</li>
<li><strong>Others (o):</strong> Everyone who does not match the owner or applicable group class.</li>
</ul>
<h4 id="theory-1-1-understanding-ls-l">1.1 Understanding <code>ls -l</code></h4><p>Run:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>-rwxr-xr-- 1 alice developers 2048 Nov 13 10:30 deploy.sh
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>File type</th>
<th>Owner</th>
<th>Group</th>
<th>Others</th>
</tr>
</thead>
<tbody><tr>
<td><code>-</code> (regular file)</td>
<td><code>rwx</code></td>
<td><code>r-x</code></td>
<td><code>r--</code></td>
</tr>
</tbody></table>
</div>
<p><code>-rwxr-xr--</code> means a regular file whose owner can read, write, and execute; group members can read and execute; others can only read.</p>
<p>The remaining output fields represent the link count, owner, group, file size, modification time, and filename.</p>
`,headings:[{id:"theory-1-linux-file-permission-fundamentals",label:"1. Linux file permission fundamentals",depth:2},{id:"theory-1-1-understanding-ls-l",label:"1.1 Understanding ls -l",depth:3}]},"m03/p1/s2":{markdown:"### 1.2 Permission values\n\n| Permission    | Symbol | Numeric value |\n| ------------- | ------ | ------------- |\n| Read          | `r`    | 4             |\n| Write         | `w`    | 2             |\n| Execute       | `x`    | 1             |\n| No permission | `-`    | 0             |\n\nPermissions are added together.\n\n| Numeric | Symbolic | Meaning                |\n| ------- | -------- | ---------------------- |\n| 0       | `---`    | No permissions         |\n| 1       | `--x`    | Execute only           |\n| 2       | `-w-`    | Write only             |\n| 3       | `-wx`    | Write + execute        |\n| 4       | `r--`    | Read only              |\n| 5       | `r-x`    | Read + execute         |\n| 6       | `rw-`    | Read + write           |\n| 7       | `rwx`    | Read + write + execute |\n",html:`<h3 id="theory-1-2-permission-values">1.2 Permission values</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Permission</th>
<th>Symbol</th>
<th>Numeric value</th>
</tr>
</thead>
<tbody><tr>
<td>Read</td>
<td><code>r</code></td>
<td>4</td>
</tr>
<tr>
<td>Write</td>
<td><code>w</code></td>
<td>2</td>
</tr>
<tr>
<td>Execute</td>
<td><code>x</code></td>
<td>1</td>
</tr>
<tr>
<td>No permission</td>
<td><code>-</code></td>
<td>0</td>
</tr>
</tbody></table>
</div>
<p>Permissions are added together.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Numeric</th>
<th>Symbolic</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>0</td>
<td><code>---</code></td>
<td>No permissions</td>
</tr>
<tr>
<td>1</td>
<td><code>--x</code></td>
<td>Execute only</td>
</tr>
<tr>
<td>2</td>
<td><code>-w-</code></td>
<td>Write only</td>
</tr>
<tr>
<td>3</td>
<td><code>-wx</code></td>
<td>Write + execute</td>
</tr>
<tr>
<td>4</td>
<td><code>r--</code></td>
<td>Read only</td>
</tr>
<tr>
<td>5</td>
<td><code>r-x</code></td>
<td>Read + execute</td>
</tr>
<tr>
<td>6</td>
<td><code>rw-</code></td>
<td>Read + write</td>
</tr>
<tr>
<td>7</td>
<td><code>rwx</code></td>
<td>Read + write + execute</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-1-2-permission-values",label:"1.2 Permission values",depth:3}]},"m03/p1/s3":{markdown:`### Permission example: 750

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
`,html:`<h3 id="theory-permission-example-750">Permission example: 750</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Class</th>
<th>Read</th>
<th>Write</th>
<th>Execute</th>
<th>Value</th>
</tr>
</thead>
<tbody><tr>
<td>Owner</td>
<td>Yes</td>
<td>Yes</td>
<td>Yes</td>
<td>7</td>
</tr>
<tr>
<td>Group</td>
<td>Yes</td>
<td>No</td>
<td>Yes</td>
<td>5</td>
</tr>
<tr>
<td>Others</td>
<td>No</td>
<td>No</td>
<td>No</td>
<td>0</td>
</tr>
</tbody></table>
</div>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>750 = rwxr-x---
chmod 750 file.txt
</code></pre></figure>
<p>This example shows the ordinary permission bits, without SUID, SGID, sticky bits, or ACL effects.</p>
`,headings:[{id:"theory-permission-example-750",label:"Permission example: 750",depth:3}]},"m03/p2/s1":{markdown:`## 2. File permissions vs directory permissions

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
`,html:`<h3 id="theory-2-file-permissions-vs-directory-permissions">2. File permissions vs directory permissions</h3><p>This distinction is extremely important in Linux.</p>
<p>The same permission bits have different meanings depending on whether the object is a file or directory.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Permission</th>
<th>Regular file</th>
<th>Directory</th>
</tr>
</thead>
<tbody><tr>
<td><code>r</code></td>
<td>Read file contents</td>
<td>List directory entry names</td>
</tr>
<tr>
<td><code>w</code></td>
<td>Modify file contents</td>
<td>Create, remove, or rename directory entries when combined with search access</td>
</tr>
<tr>
<td><code>x</code></td>
<td>Execute as a program/script where applicable</td>
<td>Traverse/search the directory</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-example-directory-access">Example: directory access</h4><p>Suppose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>drwxr-x--- root developers /srv/projects
</code></pre></figure>
<p>Interpretation:</p>
<ul>
<li>Root can list, traverse, and modify the directory.</li>
<li>Members of <code>developers</code> can list and traverse it.</li>
<li>Others have no directory access.</li>
</ul>
<p><strong>Important:</strong> Deleting a file generally depends on permissions on its parent directory, not the file&#39;s write bit.</p>
<p>For example, a user may be able to delete a read-only file from a writable directory.</p>
<p>Exceptions include sticky-directory restrictions, immutable attributes, filesystem policies, and other access controls.</p>
`,headings:[{id:"theory-2-file-permissions-vs-directory-permissions",label:"2. File permissions vs directory permissions",depth:2},{id:"theory-example-directory-access",label:"Example: directory access",depth:3}]},"m03/p2/s2":{markdown:`### Why directory execute permission matters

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
`,html:`<h3 id="theory-why-directory-execute-permission-matters">Why directory execute permission matters</h3><p>Consider:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alice/projects/app.py
</code></pre></figure>
<p>To access <code>app.py</code>, a process normally needs search (<code>x</code>) permission on each parent directory in the path.</p>
<p>Diagnose with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>namei -l /home/alice/projects/app.py
</code></pre></figure>
<p>This is often more useful than checking only the final file.</p>
`,headings:[{id:"theory-why-directory-execute-permission-matters",label:"Why directory execute permission matters",depth:3}]},"m03/p3/s1":{markdown:`## 3. \`chmod\` — change file permissions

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
`,html:`<h3 id="theory-3-chmod-change-file-permissions">3. <code>chmod</code> — change file permissions</h3><p><code>chmod</code> stands for <em>change mode</em>.</p>
<p>It modifies permission bits on files and directories.</p>
<h4 id="theory-3-1-numeric-mode">3.1 Numeric mode</h4><p>Syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod MODE FILE
</code></pre></figure>
<p>Examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod 644 config.yaml
chmod 600 private.key
chmod 755 deploy.sh
chmod 700 private-directory
</code></pre></figure>
<p>Common permission patterns:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Mode</th>
<th>Typical use</th>
</tr>
</thead>
<tbody><tr>
<td><code>600</code></td>
<td>Private configuration or key file</td>
</tr>
<tr>
<td><code>640</code></td>
<td>File readable by owner and group</td>
</tr>
<tr>
<td><code>644</code></td>
<td>Non-sensitive, readable configuration</td>
</tr>
<tr>
<td><code>700</code></td>
<td>Private directory</td>
</tr>
<tr>
<td><code>750</code></td>
<td>Restricted team directory</td>
</tr>
<tr>
<td><code>755</code></td>
<td>Publicly traversable directory or executable</td>
</tr>
<tr>
<td><code>770</code></td>
<td>Group-shared private directory</td>
</tr>
</tbody></table>
</div>
<p>These are examples, not universal requirements.</p>
`,headings:[{id:"theory-3-chmod-change-file-permissions",label:"3. chmod — change file permissions",depth:2},{id:"theory-3-1-numeric-mode",label:"3.1 Numeric mode",depth:3}]},"m03/p3/s2":{markdown:`### 3.2 Symbolic mode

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
`,html:`<h3 id="theory-3-2-symbolic-mode">3.2 Symbolic mode</h3><p>Symbolic mode uses:</p>
<ul>
<li><code>u</code> — user/owner</li>
<li><code>g</code> — group</li>
<li><code>o</code> — others</li>
<li><code>a</code> — all classes</li>
<li><code>+</code> — add permissions</li>
<li><code>-</code> — remove permissions</li>
<li><code>=</code> — set permissions exactly</li>
</ul>
<p>Examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod u+x deploy.sh
chmod g+w shared.txt
chmod o-r secret.txt
chmod a+r public.txt
chmod u=rw,g=r,o= config.txt
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod 644 app.py
chmod u+x app.py
</code></pre></figure>
<p>Result:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>-rwxr--r--
</code></pre></figure>
`,headings:[{id:"theory-3-2-symbolic-mode",label:"3.2 Symbolic mode",depth:3}]},"m03/p3/s3":{markdown:`### 3.3 Recursive chmod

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
`,html:`<h3 id="theory-3-3-recursive-chmod">3.3 Recursive chmod</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod -R 750 /srv/myapp
</code></pre></figure>
<p>This changes permissions recursively on files and directories.</p>
<p>However, applying the same mode to everything is usually inappropriate.</p>
<p>A file normally does not need execute permission simply because its parent directory needs it.</p>
<p>Better pattern:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find /srv/myapp -type d -exec chmod 750 {} +
find /srv/myapp -type f -exec chmod 640 {} +
</code></pre></figure>
<p>Then grant execute permission only to specific scripts or binaries that require it.</p>
<p>Be careful with symlinks, mount points, concurrent changes, and untrusted directory trees when applying recursive operations.</p>
`,headings:[{id:"theory-3-3-recursive-chmod",label:"3.3 Recursive chmod",depth:3}]},"m03/p3/s4":{markdown:`### 3.4 \`chmod\` and scripts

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
`,html:`<h3 id="theory-3-4-chmod-and-scripts">3.4 <code>chmod</code> and scripts</h3><p>For a shell script:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat &gt; hello.sh &lt;&lt;&#39;EOF&#39;
#!/usr/bin/env bash
echo &quot;Hello DevOps&quot;
EOF

chmod 750 hello.sh
./hello.sh
</code></pre></figure>
<p>A script without execute permission may still be readable by an interpreter:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash hello.sh
</code></pre></figure>
<p>Therefore, removing the execute bit does not prevent someone who can read a script from supplying it to an interpreter.</p>
`,headings:[{id:"theory-3-4-chmod-and-scripts",label:"3.4 chmod and scripts",depth:3}]},"m03/p4/s1":{markdown:"## 4. `chown` — change file ownership\n\n`chown` stands for *change owner*.\n\n### 4.1 Basic syntax\n\n```text\nsudo chown USER FILE\n```\n\nExample:\n\n```bash\nsudo chown alice report.txt\n```\n\nChange owner and group together:\n\n```bash\nsudo chown alice:developers report.txt\n```\n\nChange only the group using `chown`:\n\n```bash\nsudo chown :developers report.txt\n```\n",html:`<h3 id="theory-4-chown-change-file-ownership">4. <code>chown</code> — change file ownership</h3><p><code>chown</code> stands for <em>change owner</em>.</p>
<h4 id="theory-4-1-basic-syntax">4.1 Basic syntax</h4><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown USER FILE
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown alice report.txt
</code></pre></figure>
<p>Change owner and group together:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown alice:developers report.txt
</code></pre></figure>
<p>Change only the group using <code>chown</code>:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown :developers report.txt
</code></pre></figure>
`,headings:[{id:"theory-4-chown-change-file-ownership",label:"4. chown — change file ownership",depth:2},{id:"theory-4-1-basic-syntax",label:"4.1 Basic syntax",depth:3}]},"m03/p4/s2":{markdown:"### 4.2 Recursive ownership\n\n```bash\nsudo chown -R deploy:deploy /srv/myapp\n```\n\nThis is useful for controlled directories, but dangerous when used indiscriminately.\n\nDo not recursively change ownership of `/etc`, `/usr`, `/var`, or an entire application tree without understanding which files must remain owned by root or a separate service account.\n",html:`<h3 id="theory-4-2-recursive-ownership">4.2 Recursive ownership</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown -R deploy:deploy /srv/myapp
</code></pre></figure>
<p>This is useful for controlled directories, but dangerous when used indiscriminately.</p>
<p>Do not recursively change ownership of <code>/etc</code>, <code>/usr</code>, <code>/var</code>, or an entire application tree without understanding which files must remain owned by root or a separate service account.</p>
`,headings:[{id:"theory-4-2-recursive-ownership",label:"4.2 Recursive ownership",depth:3}]},"m03/p4/s3":{markdown:`### 4.3 Real-world deployment example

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
`,html:`<h3 id="theory-4-3-real-world-deployment-example">4.3 Real-world deployment example</h3><p>A common production model separates the deployment identity from the runtime identity.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/srv/myapp/releases     deploy-controlled release artifacts
/etc/myapp              root-controlled configuration
/var/lib/myapp          appsvc-controlled persistent data
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d -o deploy -g deploy -m 750 /srv/myapp/releases
sudo install -d -o root -g appsvc -m 750 /etc/myapp
sudo install -d -o appsvc -g appsvc -m 750 /var/lib/myapp
</code></pre></figure>
<p>This assumes the accounts and groups exist.</p>
<p>The application runtime identity should generally not be able to modify its own executable code or privileged configuration.</p>
`,headings:[{id:"theory-4-3-real-world-deployment-example",label:"4.3 Real-world deployment example",depth:3}]},"m03/p5/s1":{markdown:`## 5. \`chgrp\` — change group ownership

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
`,html:`<h3 id="theory-5-chgrp-change-group-ownership">5. <code>chgrp</code> — change group ownership</h3><p><code>chgrp</code> changes the group associated with a file or directory.</p>
<p>Syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chgrp GROUP FILE
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chgrp developers project.txt
</code></pre></figure>
<p>Recursive example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chgrp -R developers /srv/team-project
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l project.txt
stat project.txt
</code></pre></figure>
<h4 id="theory-chown-vs-chgrp"><code>chown</code> vs <code>chgrp</code></h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Changes</th>
</tr>
</thead>
<tbody><tr>
<td><code>chown alice file</code></td>
<td>Owner</td>
</tr>
<tr>
<td><code>chown alice:developers file</code></td>
<td>Owner and group</td>
</tr>
<tr>
<td><code>chown :developers file</code></td>
<td>Group</td>
</tr>
<tr>
<td><code>chgrp developers file</code></td>
<td>Group</td>
</tr>
</tbody></table>
</div>
<p>Non-root users may be permitted to change a file&#39;s group to one of their own groups, subject to filesystem and system restrictions.</p>
<p>Changing the owner generally requires elevated privileges.</p>
`,headings:[{id:"theory-5-chgrp-change-group-ownership",label:"5. chgrp — change group ownership",depth:2},{id:"theory-chown-vs-chgrp",label:"chown vs chgrp",depth:3}]},"m03/p6/s1":{markdown:`## 6. \`umask\` — default permission restrictions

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
`,html:`<h3 id="theory-6-umask-default-permission-restrictions">6. <code>umask</code> — default permission restrictions</h3><p><code>umask</code> controls which permission bits are removed when a process creates new filesystem objects.</p>
<p>It does not grant permissions. It restricts the mode requested during creation.</p>
<h4 id="theory-6-1-inspect-umask">6.1 Inspect umask</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>umask
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0022
</code></pre></figure>
<p>Show symbolic representation:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>umask -S
</code></pre></figure>
`,headings:[{id:"theory-6-umask-default-permission-restrictions",label:"6. umask — default permission restrictions",depth:2},{id:"theory-6-1-inspect-umask",label:"6.1 Inspect umask",depth:3}]},"m03/p6/s2":{markdown:"### 6.2 How umask works\n\nFor ordinary file creation, programs commonly request mode `0666`.\n\nFor directories, programs commonly request mode `0777`.\n\nThe kernel applies:\n\n```text\nFinal mode = requested mode & ~umask\n```\n\nThis is a bitwise operation, not ordinary arithmetic subtraction.\n\nTypical results:\n\n| Umask | New file | New directory |\n| ----- | -------- | ------------- |\n| `000` | `666`    | `777`         |\n| `002` | `664`    | `775`         |\n| `022` | `644`    | `755`         |\n| `027` | `640`    | `750`         |\n| `077` | `600`    | `700`         |\n\nThese results assume standard requested modes, no default ACL changing the outcome, and no additional application-specific restrictions.\n",html:`<h3 id="theory-6-2-how-umask-works">6.2 How umask works</h3><p>For ordinary file creation, programs commonly request mode <code>0666</code>.</p>
<p>For directories, programs commonly request mode <code>0777</code>.</p>
<p>The kernel applies:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Final mode = requested mode &amp; ~umask
</code></pre></figure>
<p>This is a bitwise operation, not ordinary arithmetic subtraction.</p>
<p>Typical results:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Umask</th>
<th>New file</th>
<th>New directory</th>
</tr>
</thead>
<tbody><tr>
<td><code>000</code></td>
<td><code>666</code></td>
<td><code>777</code></td>
</tr>
<tr>
<td><code>002</code></td>
<td><code>664</code></td>
<td><code>775</code></td>
</tr>
<tr>
<td><code>022</code></td>
<td><code>644</code></td>
<td><code>755</code></td>
</tr>
<tr>
<td><code>027</code></td>
<td><code>640</code></td>
<td><code>750</code></td>
</tr>
<tr>
<td><code>077</code></td>
<td><code>600</code></td>
<td><code>700</code></td>
</tr>
</tbody></table>
</div>
<p>These results assume standard requested modes, no default ACL changing the outcome, and no additional application-specific restrictions.</p>
`,headings:[{id:"theory-6-2-how-umask-works",label:"6.2 How umask works",depth:3}]},"m03/p6/s3":{markdown:`### 6.3 Hands-on umask test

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
`,html:`<h3 id="theory-6-3-hands-on-umask-test">6.3 Hands-on umask test</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -p ~/permission-lab
cd ~/permission-lab

umask 077
touch private.txt
mkdir private-dir

stat -c &#39;%a %n&#39; private.txt private-dir
</code></pre></figure>
<p>Expected:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>600 private.txt
700 private-dir
</code></pre></figure>
`,headings:[{id:"theory-6-3-hands-on-umask-test",label:"6.3 Hands-on umask test",depth:3}]},"m03/p6/s4":{markdown:`### 6.4 Where is umask configured?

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
`,html:`<h3 id="theory-6-4-where-is-umask-configured">6.4 Where is umask configured?</h3><p>Depending on the distribution and login method, umask may be set through:</p>
<ul>
<li><code>/etc/login.defs</code></li>
<li>PAM session modules</li>
<li><code>/etc/profile</code></li>
<li>Shell startup files</li>
<li>systemd service configuration</li>
<li>Application code</li>
</ul>
<p>For a systemd service, <code>UMask=</code> can specify the service&#39;s creation mask.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
User=myapp
UMask=0027
</code></pre></figure>
<p>A production service should explicitly control the permissions of sensitive files rather than relying only on a global umask.</p>
`,headings:[{id:"theory-6-4-where-is-umask-configured",label:"6.4 Where is umask configured?",depth:3}]},"m03/p7/s1":{markdown:`## 7. ACLs — Access Control Lists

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
`,html:`<h3 id="theory-7-acls-access-control-lists">7. ACLs — Access Control Lists</h3><p>Traditional Unix permissions have three main classes: owner, group, and others.</p>
<p>Sometimes that model is too restrictive.</p>
<p>For example, suppose a file is owned by <code>alice</code>, belongs to <code>developers</code>, but a monitoring user needs read-only access.</p>
<p>You do not necessarily want to change the file&#39;s owner or primary group.</p>
<p>POSIX ACLs provide additional per-user and per-group entries on supporting filesystems.</p>
<h4 id="theory-7-1-inspect-acls">7.1 Inspect ACLs</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl report.txt
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># file: report.txt
# owner: alice
# group: developers
user::rw-
group::r--
other::---
</code></pre></figure>
`,headings:[{id:"theory-7-acls-access-control-lists",label:"7. ACLs — Access Control Lists",depth:2},{id:"theory-7-1-inspect-acls",label:"7.1 Inspect ACLs",depth:3}]},"m03/p7/s2":{markdown:`### 7.2 Grant access to a specific user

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
`,html:`<h3 id="theory-7-2-grant-access-to-a-specific-user">7.2 Grant access to a specific user</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -m u:bob:r-- report.txt
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl report.txt
</code></pre></figure>
<p>Possible result:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>user::rw-
user:bob:r--
group::r--
mask::r--
other::---
</code></pre></figure>
<p>The ACL mask limits effective permissions for named users, named groups, and the owning group class. It does not limit the file owner&#39;s entry or the others entry.</p>
`,headings:[{id:"theory-7-2-grant-access-to-a-specific-user",label:"7.2 Grant access to a specific user",depth:3}]},"m03/p7/s3":{markdown:"### 7.3 Grant group access\n\n```bash\nsetfacl -m g:auditors:r-- report.txt\n```\n\nGrant read and write:\n\n```bash\nsetfacl -m u:bob:rw- report.txt\n```\n\nRemove a named user's ACL entry:\n\n```bash\nsetfacl -x u:bob report.txt\n```\n\nRemove extended ACL entries:\n\n```bash\nsetfacl -b report.txt\n```\n",html:`<h3 id="theory-7-3-grant-group-access">7.3 Grant group access</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -m g:auditors:r-- report.txt
</code></pre></figure>
<p>Grant read and write:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -m u:bob:rw- report.txt
</code></pre></figure>
<p>Remove a named user&#39;s ACL entry:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -x u:bob report.txt
</code></pre></figure>
<p>Remove extended ACL entries:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -b report.txt
</code></pre></figure>
`,headings:[{id:"theory-7-3-grant-group-access",label:"7.3 Grant group access",depth:3}]},"m03/p7/s4":{markdown:`### 7.4 Default ACLs for directories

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
`,html:`<h3 id="theory-7-4-default-acls-for-directories">7.4 Default ACLs for directories</h3><p>Default ACLs specify ACL entries that newly created children inherit, subject to creation-mode rules.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /srv/shared
sudo chgrp developers /srv/shared
sudo chmod 2770 /srv/shared

sudo setfacl -m g:developers:rwx /srv/shared
sudo setfacl -d -m g:developers:rwx /srv/shared
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl /srv/shared
</code></pre></figure>
<p>A default ACL is not retroactive: existing files and directories are not automatically changed.</p>
`,headings:[{id:"theory-7-4-default-acls-for-directories",label:"7.4 Default ACLs for directories",depth:3}]},"m03/p7/s5":{markdown:`### 7.5 ACL mask troubleshooting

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
`,html:`<h3 id="theory-7-5-acl-mask-troubleshooting">7.5 ACL mask troubleshooting</h3><p>Suppose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>user:bob:rwx
mask::r--
</code></pre></figure>
<p>Bob&#39;s effective permissions are restricted to read-only by the ACL mask.</p>
<p>This explains why an ACL entry may appear to grant access but the user still receives <code>Permission denied</code>.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl file.txt
</code></pre></figure>
<p>Also remember that ACL access to the final file does not eliminate the need for search permission on its parent directories.</p>
`,headings:[{id:"theory-7-5-acl-mask-troubleshooting",label:"7.5 ACL mask troubleshooting",depth:3}]},"m03/p7/s6":{markdown:`### 7.6 Standard permissions vs ACLs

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
`,html:`<h3 id="theory-7-6-standard-permissions-vs-acls">7.6 Standard permissions vs ACLs</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Feature</th>
<th>Standard Unix permissions</th>
<th>POSIX ACL</th>
</tr>
</thead>
<tbody><tr>
<td>Owner access</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Owning group access</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Others access</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Specific named user</td>
<td>No</td>
<td>Yes</td>
</tr>
<tr>
<td>Multiple named groups</td>
<td>No</td>
<td>Yes</td>
</tr>
<tr>
<td>Inheritance defaults</td>
<td>Limited through umask/SGID</td>
<td>Default ACLs on directories</td>
</tr>
<tr>
<td>Complexity</td>
<td>Low</td>
<td>Higher</td>
</tr>
</tbody></table>
</div>
<p>Use ordinary permissions when they are sufficient. Use ACLs when additional access rules are genuinely needed.</p>
`,headings:[{id:"theory-7-6-standard-permissions-vs-acls",label:"7.6 Standard permissions vs ACLs",depth:3}]},"m03/p8/s1":{markdown:`## 8. Special permissions: SUID, SGID, and sticky bit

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
`,html:`<h3 id="theory-8-special-permissions-suid-sgid-and-sticky-bit">8. Special permissions: SUID, SGID, and sticky bit</h3><p>Linux also supports special permission bits.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Special bit</th>
<th>Numeric value</th>
<th>Primary purpose</th>
</tr>
</thead>
<tbody><tr>
<td>SUID</td>
<td>4000</td>
<td>Execute eligible programs with file owner&#39;s effective UID</td>
</tr>
<tr>
<td>SGID</td>
<td>2000</td>
<td>Execute eligible programs with file group&#39;s effective GID; group inheritance on directories</td>
</tr>
<tr>
<td>Sticky bit</td>
<td>1000</td>
<td>Restrict deletion/renaming within shared directories</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-8-1-suid">8.1 SUID</h4><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /usr/bin/passwd
</code></pre></figure>
<p>On systems using a setuid <code>passwd</code> executable, the owner execute field may show <code>s</code>.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>-rwsr-xr-x root root ... /usr/bin/passwd
</code></pre></figure>
<p>SUID is primarily meaningful for executable binaries. Linux generally ignores setuid bits on interpreted scripts for security reasons.</p>
<p>Do not experiment with setuid-root executables on production servers.</p>
`,headings:[{id:"theory-8-special-permissions-suid-sgid-and-sticky-bit",label:"8. Special permissions: SUID, SGID, and sticky bit",depth:2},{id:"theory-8-1-suid",label:"8.1 SUID",depth:3}]},"m03/p8/s2":{markdown:`### 8.2 SGID

Create a shared directory:

\`\`\`bash
sudo mkdir -p /srv/devteam
sudo chgrp developers /srv/devteam
sudo chmod 2770 /srv/devteam
\`\`\`

The leading \`2\` enables SGID.

New children normally inherit the directory's group, which is useful for collaboration.
`,html:`<h3 id="theory-8-2-sgid">8.2 SGID</h3><p>Create a shared directory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /srv/devteam
sudo chgrp developers /srv/devteam
sudo chmod 2770 /srv/devteam
</code></pre></figure>
<p>The leading <code>2</code> enables SGID.</p>
<p>New children normally inherit the directory&#39;s group, which is useful for collaboration.</p>
`,headings:[{id:"theory-8-2-sgid",label:"8.2 SGID",depth:3}]},"m03/p8/s3":{markdown:`### 8.3 Sticky bit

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
`,html:`<h3 id="theory-8-3-sticky-bit">8.3 Sticky bit</h3><p>The classic example is <code>/tmp</code>.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /tmp
</code></pre></figure>
<p>Typical result:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>drwxrwxrwt ... /tmp
</code></pre></figure>
<p>The <code>t</code> represents the sticky bit combined with execute permission.</p>
<p>In a sticky directory, users cannot normally delete or rename other users&#39; files merely because the directory is writable. The file owner, directory owner, or an appropriately privileged process may still do so.</p>
`,headings:[{id:"theory-8-3-sticky-bit",label:"8.3 Sticky bit",depth:3}]},"m03/p8/s4":{markdown:"### Special permission examples\n\n```bash\nchmod 1777 shared-temp\nchmod 2770 shared-project\n```\n\n`1777` is appropriate only for directories intended to be writable by all local users, with sticky-bit protection.\n",html:`<h3 id="theory-special-permission-examples">Special permission examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod 1777 shared-temp
chmod 2770 shared-project
</code></pre></figure>
<p><code>1777</code> is appropriate only for directories intended to be writable by all local users, with sticky-bit protection.</p>
`,headings:[{id:"theory-special-permission-examples",label:"Special permission examples",depth:3}]},"m03/p9/s1":{markdown:`## 9. How Linux evaluates file access internally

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
`,html:`<h3 id="theory-9-how-linux-evaluates-file-access-internally">9. How Linux evaluates file access internally</h3><p>Linux does not simply check whether a filename says <code>777</code>.</p>
<p>The kernel evaluates credentials and multiple layers of access control.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Process credentials -&gt; parent-directory search -&gt; filesystem permissions/ACLs
-&gt; additional security controls -&gt; allow or deny the operation
</code></pre></figure>
<p>The checks consider filesystem UID/GID, supplementary groups and capabilities, path permissions, ACLs, and controls such as SELinux, AppArmor and mount restrictions.</p>
<h4 id="theory-important-permission-evaluation-rules">Important permission evaluation rules</h4><p>Under traditional discretionary access control:</p>
<ol>
<li>If the process matches the file owner, the owner permissions apply.</li>
<li>Otherwise, matching group permissions are considered, including relevant ACL entries.</li>
<li>Otherwise, the others permissions apply.</li>
</ol>
<p>These classes are not simply added together.</p>
<p>For example, if Alice owns a file but has no owner read permission, she does not automatically gain read access through the <code>others</code> bits.</p>
<p>Root and processes with appropriate capabilities may bypass certain discretionary permission checks, but they are not exempt from every security mechanism or filesystem restriction.</p>
`,headings:[{id:"theory-9-how-linux-evaluates-file-access-internally",label:"9. How Linux evaluates file access internally",depth:2},{id:"theory-important-permission-evaluation-rules",label:"Important permission evaluation rules",depth:3}]},"m03/p10/s1":{markdown:`## 10. Production DevOps use cases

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
`,html:`<h3 id="theory-10-production-devops-use-cases">10. Production DevOps use cases</h3><h4 id="theory-10-1-ssh-private-key-permissions">10.1 SSH private key permissions</h4><p>A common private-key configuration is:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod 600 ~/.ssh/id_ed25519
chmod 700 ~/.ssh
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld ~/.ssh
ls -l ~/.ssh/id_ed25519
</code></pre></figure>
<p>The SSH client may refuse to use a private key whose permissions expose it to other users.</p>
`,headings:[{id:"theory-10-production-devops-use-cases",label:"10. Production DevOps use cases",depth:2},{id:"theory-10-1-ssh-private-key-permissions",label:"10.1 SSH private key permissions",depth:3}]},"m03/p10/s2":{markdown:`### 10.2 Application secrets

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
`,html:`<h3 id="theory-10-2-application-secrets">10.2 Application secrets</h3><p>Suppose an application reads:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/myapp/secrets.env
</code></pre></figure>
<p>Configure a dedicated owner and group:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown root:myapp /etc/myapp/secrets.env
sudo chmod 640 /etc/myapp/secrets.env
</code></pre></figure>
<p>This permits root to modify the file and members of the <code>myapp</code> group to read it.</p>
<p>Be aware that environment variables and environment files are not complete secret-management solutions. For production, consider a secrets manager, runtime access controls, rotation, and audit logging.</p>
`,headings:[{id:"theory-10-2-application-secrets",label:"10.2 Application secrets",depth:3}]},"m03/p10/s3":{markdown:`### 10.3 GitHub Actions deployment permissions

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
`,html:`<h3 id="theory-10-3-github-actions-deployment-permissions">10.3 GitHub Actions deployment permissions</h3><p>A deployment account may need write access to a release directory but should not own every system file.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d \\
  -o deploy \\
  -g deploy \\
  -m 750 \\
  /srv/myapp/releases
</code></pre></figure>
<p>A systemd service can then run the application as a separate, less-privileged identity.</p>
`,headings:[{id:"theory-10-3-github-actions-deployment-permissions",label:"10.3 GitHub Actions deployment permissions",depth:3}]},"m03/p10/s4":{markdown:`### 10.4 Docker socket security

You may see:

\`\`\`bash
sudo usermod -aG docker deploy
\`\`\`

This can enable a deployment user to interact with the Docker daemon.

**Security warning:** Membership in the \`docker\` group is effectively root-equivalent on typical rootful Docker installations. Do not treat it as a harmless group permission.

For stronger isolation, consider rootless Docker, controlled CI/CD runners, or a dedicated deployment mechanism.
`,html:`<h3 id="theory-10-4-docker-socket-security">10.4 Docker socket security</h3><p>You may see:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG docker deploy
</code></pre></figure>
<p>This can enable a deployment user to interact with the Docker daemon.</p>
<p><strong>Security warning:</strong> Membership in the <code>docker</code> group is effectively root-equivalent on typical rootful Docker installations. Do not treat it as a harmless group permission.</p>
<p>For stronger isolation, consider rootless Docker, controlled CI/CD runners, or a dedicated deployment mechanism.</p>
`,headings:[{id:"theory-10-4-docker-socket-security",label:"10.4 Docker socket security",depth:3}]},"m03/p10/s5":{markdown:`### 10.5 Kubernetes connection

Linux file permissions also matter inside containers.

Examples include:

- Container process UID/GID.
- Writable mounted volumes.
- Kubernetes \`runAsUser\`.
- Kubernetes \`runAsGroup\`.
- Kubernetes \`fsGroup\`.
- Read-only root filesystems.

Kubernetes adds its own security context and storage behavior, so Linux permissions remain essential even after learning container orchestration.
`,html:`<h3 id="theory-10-5-kubernetes-connection">10.5 Kubernetes connection</h3><p>Linux file permissions also matter inside containers.</p>
<p>Examples include:</p>
<ul>
<li>Container process UID/GID.</li>
<li>Writable mounted volumes.</li>
<li>Kubernetes <code>runAsUser</code>.</li>
<li>Kubernetes <code>runAsGroup</code>.</li>
<li>Kubernetes <code>fsGroup</code>.</li>
<li>Read-only root filesystems.</li>
</ul>
<p>Kubernetes adds its own security context and storage behavior, so Linux permissions remain essential even after learning container orchestration.</p>
`,headings:[{id:"theory-10-5-kubernetes-connection",label:"10.5 Kubernetes connection",depth:3}]},"m03/p11/s1":{markdown:`## 11. Troubleshooting permission failures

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
`,html:`<h3 id="theory-11-troubleshooting-permission-failures">11. Troubleshooting permission failures</h3><h4 id="theory-scenario-1-permission-denied-while-executing-a-script">Scenario 1: <code>Permission denied</code> while executing a script</h4><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash: ./deploy.sh: Permission denied
</code></pre></figure>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l deploy.sh
namei -l ./deploy.sh
findmnt -T deploy.sh
</code></pre></figure>
<p>Possible causes:</p>
<ul>
<li>Missing execute permission.</li>
<li>No search permission on a parent directory.</li>
<li>Filesystem mounted with <code>noexec</code>.</li>
<li>SELinux/AppArmor restrictions.</li>
</ul>
<p>If execute permission is the actual issue:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod u+x deploy.sh
</code></pre></figure>
`,headings:[{id:"theory-11-troubleshooting-permission-failures",label:"11. Troubleshooting permission failures",depth:2},{id:"theory-scenario-1-permission-denied-while-executing-a-script",label:"Scenario 1: Permission denied while executing a script",depth:3}]},"m03/p11/s2":{markdown:`### Scenario 2: Cannot write to application directory

Diagnose:

\`\`\`bash
id
ls -ld /var/lib/myapp
namei -l /var/lib/myapp/data
getfacl /var/lib/myapp
\`\`\`

Fix only the necessary ownership or permissions.

Avoid using \`chmod -R 777\` as a shortcut.
`,html:`<h3 id="theory-scenario-2-cannot-write-to-application-directory">Scenario 2: Cannot write to application directory</h3><p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id
ls -ld /var/lib/myapp
namei -l /var/lib/myapp/data
getfacl /var/lib/myapp
</code></pre></figure>
<p>Fix only the necessary ownership or permissions.</p>
<p>Avoid using <code>chmod -R 777</code> as a shortcut.</p>
`,headings:[{id:"theory-scenario-2-cannot-write-to-application-directory",label:"Scenario 2: Cannot write to application directory",depth:3}]},"m03/p11/s3":{markdown:`### Scenario 3: ACL entry exists but access is denied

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
`,html:`<h3 id="theory-scenario-3-acl-entry-exists-but-access-is-denied">Scenario 3: ACL entry exists but access is denied</h3><p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl report.txt
</code></pre></figure>
<p>Look for:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>user:bob:rwx
mask::r--
</code></pre></figure>
<p>The mask may be restricting Bob&#39;s effective permissions.</p>
<p>Also verify the parent directories and other security policies.</p>
`,headings:[{id:"theory-scenario-3-acl-entry-exists-but-access-is-denied",label:"Scenario 3: ACL entry exists but access is denied",depth:3}]},"m03/p11/s4":{markdown:`### Scenario 4: Permission denied even as root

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
`,html:`<h3 id="theory-scenario-4-permission-denied-even-as-root">Scenario 4: Permission denied even as root</h3><p>Possible causes include:</p>
<ul>
<li>Read-only filesystem.</li>
<li>Immutable attribute.</li>
<li>SELinux/AppArmor policy.</li>
<li>NFS root squashing.</li>
<li>Missing Linux capabilities.</li>
<li>Container restrictions.</li>
</ul>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -T /path/to/file
lsattr /path/to/file
ls -l /path/to/file
</code></pre></figure>
<p>Then inspect relevant security logs and mount configuration.</p>
`,headings:[{id:"theory-scenario-4-permission-denied-even-as-root",label:"Scenario 4: Permission denied even as root",depth:3}]},"m03/p11/s5":{markdown:`### Scenario 5: New files have unexpected permissions

Check:

\`\`\`bash
umask
getfacl .
stat -c '%a %n' .
\`\`\`

Potential causes include process umask, default ACLs, application-requested modes, and filesystem-specific behavior.
`,html:`<h3 id="theory-scenario-5-new-files-have-unexpected-permissions">Scenario 5: New files have unexpected permissions</h3><p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>umask
getfacl .
stat -c &#39;%a %n&#39; .
</code></pre></figure>
<p>Potential causes include process umask, default ACLs, application-requested modes, and filesystem-specific behavior.</p>
`,headings:[{id:"theory-scenario-5-new-files-have-unexpected-permissions",label:"Scenario 5: New files have unexpected permissions",depth:3}]},"m03/p12/s1":{markdown:`## 12. Hands-on practical labs

Practice these in a disposable Linux VM. The commands should operate only on your designated lab directories.

**Permission management lab tracker**

Six practical labs, with five tasks in each.

### Lab 1 · chmod fundamentals

- Create a test file and directory

- Inspect their permissions with ls -l and stat

- Apply numeric modes 600, 640, 644 and 755

- Apply symbolic permission changes

- Explain the resulting permission strings
`,html:`<h3 id="theory-12-hands-on-practical-labs">12. Hands-on practical labs</h3><p>Practice these in a disposable Linux VM. The commands should operate only on your designated lab directories.</p>
<p><strong>Permission management lab tracker</strong></p>
<p>Six practical labs, with five tasks in each.</p>
<h4 id="theory-lab-1-chmod-fundamentals">Lab 1 · chmod fundamentals</h4><ul>
<li><p>Create a test file and directory</p>
</li>
<li><p>Inspect their permissions with ls -l and stat</p>
</li>
<li><p>Apply numeric modes 600, 640, 644 and 755</p>
</li>
<li><p>Apply symbolic permission changes</p>
</li>
<li><p>Explain the resulting permission strings</p>
</li>
</ul>
`,headings:[{id:"theory-12-hands-on-practical-labs",label:"12. Hands-on practical labs",depth:2},{id:"theory-lab-1-chmod-fundamentals",label:"Lab 1 · chmod fundamentals",depth:3}]},"m03/p12/s2":{markdown:`### Lab 2 · chown and chgrp

- Create two test users and a shared group

- Create a test directory

- Change file ownership using chown

- Change group ownership using chgrp

- Verify ownership with stat and ls
`,html:`<h3 id="theory-lab-2-chown-and-chgrp">Lab 2 · chown and chgrp</h3><ul>
<li><p>Create two test users and a shared group</p>
</li>
<li><p>Create a test directory</p>
</li>
<li><p>Change file ownership using chown</p>
</li>
<li><p>Change group ownership using chgrp</p>
</li>
<li><p>Verify ownership with stat and ls</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-chown-and-chgrp",label:"Lab 2 · chown and chgrp",depth:3}]},"m03/p12/s3":{markdown:`### Lab 3 · umask

- Inspect the current umask

- Set umask 022 and create test objects

- Set umask 077 and create test objects

- Compare resulting modes

- Explain why regular files are not executable by default
`,html:`<h3 id="theory-lab-3-umask">Lab 3 · umask</h3><ul>
<li><p>Inspect the current umask</p>
</li>
<li><p>Set umask 022 and create test objects</p>
</li>
<li><p>Set umask 077 and create test objects</p>
</li>
<li><p>Compare resulting modes</p>
</li>
<li><p>Explain why regular files are not executable by default</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-umask",label:"Lab 3 · umask",depth:3}]},"m03/p12/s4":{markdown:`### Lab 4 · ACLs

- Create a test file owned by one user

- Grant another user read access with setfacl

- Inspect effective ACL entries

- Test access under a second user

- Remove the ACL and verify access changes
`,html:`<h3 id="theory-lab-4-acls">Lab 4 · ACLs</h3><ul>
<li><p>Create a test file owned by one user</p>
</li>
<li><p>Grant another user read access with setfacl</p>
</li>
<li><p>Inspect effective ACL entries</p>
</li>
<li><p>Test access under a second user</p>
</li>
<li><p>Remove the ACL and verify access changes</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-acls",label:"Lab 4 · ACLs",depth:3}]},"m03/p12/s5":{markdown:`### Lab 5 · SGID and sticky bit

- Create a shared group directory

- Enable SGID and verify group inheritance

- Create a separate world-writable test directory

- Enable the sticky bit

- Test file deletion restrictions between users
`,html:`<h3 id="theory-lab-5-sgid-and-sticky-bit">Lab 5 · SGID and sticky bit</h3><ul>
<li><p>Create a shared group directory</p>
</li>
<li><p>Enable SGID and verify group inheritance</p>
</li>
<li><p>Create a separate world-writable test directory</p>
</li>
<li><p>Enable the sticky bit</p>
</li>
<li><p>Test file deletion restrictions between users</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-sgid-and-sticky-bit",label:"Lab 5 · SGID and sticky bit",depth:3}]},"m03/p12/s6":{markdown:`### Lab 6 · Production troubleshooting

- Simulate an application write failure

- Diagnose owner, group and path permissions

- Simulate an ACL mask restriction

- Repair permissions with least privilege

- Document root cause, fix and prevention

 
`,html:`<h3 id="theory-lab-6-production-troubleshooting">Lab 6 · Production troubleshooting</h3><ul>
<li><p>Simulate an application write failure</p>
</li>
<li><p>Diagnose owner, group and path permissions</p>
</li>
<li><p>Simulate an ACL mask restriction</p>
</li>
<li><p>Repair permissions with least privilege</p>
</li>
<li><p>Document root cause, fix and prevention</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-production-troubleshooting",label:"Lab 6 · Production troubleshooting",depth:3}]},"m03/p13/s1":{markdown:`## 13. Interview questions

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
`,html:`<h3 id="theory-13-interview-questions">13. Interview questions</h3><p>Try answering each question before checking the relevant section.</p>
<ul>
<li><p>What is the difference between chmod, chown and chgrp?</p>
</li>
<li><p>What does chmod 755 mean?</p>
</li>
<li><p>What does chmod 644 mean?</p>
</li>
<li><p>Why does a directory need execute permission?</p>
</li>
<li><p>Can a user delete a file without write permission on the file?</p>
</li>
<li><p>What is umask 027?</p>
</li>
<li><p>What is the difference between ACL and standard permissions?</p>
</li>
<li><p>What is the ACL mask?</p>
</li>
<li><p>What is the purpose of SGID on a directory?</p>
</li>
<li><p>What does the sticky bit do?</p>
</li>
<li><p>Why is chmod 777 dangerous?</p>
</li>
<li><p>Why might root still receive Permission denied?</p>
</li>
</ul>
`,headings:[{id:"theory-13-interview-questions",label:"13. Interview questions",depth:2}]},"m03/p14/s1":{markdown:"## 14. Essential command reference\n\n| Command       | Purpose                                   |\n| ------------- | ----------------------------------------- |\n| `ls -l`       | View permissions and ownership            |\n| `stat`        | Inspect detailed file metadata            |\n| `chmod`       | Change permission bits                    |\n| `chown`       | Change file owner and optionally group    |\n| `chgrp`       | Change file group                         |\n| `umask`       | View or set creation permission mask      |\n| `getfacl`     | Inspect ACL entries                       |\n| `setfacl`     | Modify ACL entries                        |\n| `namei -l`    | Inspect each component of a path          |\n| `id`          | Inspect process/user identity information |\n| `groups`      | Show group memberships                    |\n| `find -perm`  | Search files by permission bits           |\n| `find -user`  | Search files by owner                     |\n| `find -group` | Search files by group                     |\n| `findmnt`     | Inspect filesystem mounts                 |\n| `lsattr`      | Inspect supported filesystem attributes   |\n| `chattr`      | Modify supported filesystem attributes    |\n",html:`<h3 id="theory-14-essential-command-reference">14. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>ls -l</code></td>
<td>View permissions and ownership</td>
</tr>
<tr>
<td><code>stat</code></td>
<td>Inspect detailed file metadata</td>
</tr>
<tr>
<td><code>chmod</code></td>
<td>Change permission bits</td>
</tr>
<tr>
<td><code>chown</code></td>
<td>Change file owner and optionally group</td>
</tr>
<tr>
<td><code>chgrp</code></td>
<td>Change file group</td>
</tr>
<tr>
<td><code>umask</code></td>
<td>View or set creation permission mask</td>
</tr>
<tr>
<td><code>getfacl</code></td>
<td>Inspect ACL entries</td>
</tr>
<tr>
<td><code>setfacl</code></td>
<td>Modify ACL entries</td>
</tr>
<tr>
<td><code>namei -l</code></td>
<td>Inspect each component of a path</td>
</tr>
<tr>
<td><code>id</code></td>
<td>Inspect process/user identity information</td>
</tr>
<tr>
<td><code>groups</code></td>
<td>Show group memberships</td>
</tr>
<tr>
<td><code>find -perm</code></td>
<td>Search files by permission bits</td>
</tr>
<tr>
<td><code>find -user</code></td>
<td>Search files by owner</td>
</tr>
<tr>
<td><code>find -group</code></td>
<td>Search files by group</td>
</tr>
<tr>
<td><code>findmnt</code></td>
<td>Inspect filesystem mounts</td>
</tr>
<tr>
<td><code>lsattr</code></td>
<td>Inspect supported filesystem attributes</td>
</tr>
<tr>
<td><code>chattr</code></td>
<td>Modify supported filesystem attributes</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-14-essential-command-reference",label:"14. Essential command reference",depth:2}]},"m03/p15/s1":{markdown:"## 15. Production readiness checklist\n\nYou should be able to explain and demonstrate all of the following:\n\n- Interpret Linux permission strings and octal modes.\n- Explain the different meanings of permissions on files and directories.\n- Use `chmod` in numeric and symbolic modes.\n- Manage ownership using `chown` and `chgrp`.\n- Configure appropriate default permissions using `umask`.\n- Apply and troubleshoot POSIX ACLs.\n- Understand SUID, SGID, and sticky-bit behavior.\n- Diagnose `Permission denied` errors systematically.\n- Design least-privilege access for applications and deployment users.\n- Explain why root, Docker group membership, and privileged service accounts require careful controls.\n\n**Final project:** Configure a Linux application server with separate `admin`, `deploy`, and `appsvc` identities. The deployment account should manage releases, the application identity should read code and write only to its data directory, and the administrator should control system configuration. Verify both allowed and denied operations using actual login sessions.\n\nThe next module is **Linux Process Management**, covering `ps`, `top`, `htop`, `kill`, `killall`, `jobs`, `bg`, `fg`, process states, signals, priorities, `nice`, `renice`, systemd services, and production troubleshooting.\n",html:`<h3 id="theory-15-production-readiness-checklist">15. Production readiness checklist</h3><p>You should be able to explain and demonstrate all of the following:</p>
<ul>
<li>Interpret Linux permission strings and octal modes.</li>
<li>Explain the different meanings of permissions on files and directories.</li>
<li>Use <code>chmod</code> in numeric and symbolic modes.</li>
<li>Manage ownership using <code>chown</code> and <code>chgrp</code>.</li>
<li>Configure appropriate default permissions using <code>umask</code>.</li>
<li>Apply and troubleshoot POSIX ACLs.</li>
<li>Understand SUID, SGID, and sticky-bit behavior.</li>
<li>Diagnose <code>Permission denied</code> errors systematically.</li>
<li>Design least-privilege access for applications and deployment users.</li>
<li>Explain why root, Docker group membership, and privileged service accounts require careful controls.</li>
</ul>
<p><strong>Final project:</strong> Configure a Linux application server with separate <code>admin</code>, <code>deploy</code>, and <code>appsvc</code> identities. The deployment account should manage releases, the application identity should read code and write only to its data directory, and the administrator should control system configuration. Verify both allowed and denied operations using actual login sessions.</p>
<p>The next module is <strong>Linux Process Management</strong>, covering <code>ps</code>, <code>top</code>, <code>htop</code>, <code>kill</code>, <code>killall</code>, <code>jobs</code>, <code>bg</code>, <code>fg</code>, process states, signals, priorities, <code>nice</code>, <code>renice</code>, systemd services, and production troubleshooting.</p>
`,headings:[{id:"theory-15-production-readiness-checklist",label:"15. Production readiness checklist",depth:2}]}},n=[{id:"l_3_guide",routes:["m03/overview/s1","m03/p1/s1","m03/p1/s2","m03/p1/s3","m03/p2/s1","m03/p2/s2","m03/p3/s1","m03/p3/s2","m03/p3/s3","m03/p3/s4","m03/p4/s1","m03/p4/s2","m03/p4/s3","m03/p5/s1","m03/p6/s1","m03/p6/s2","m03/p6/s3","m03/p6/s4","m03/p7/s1","m03/p7/s2","m03/p7/s3","m03/p7/s4","m03/p7/s5","m03/p7/s6","m03/p8/s1","m03/p8/s2","m03/p8/s3","m03/p8/s4","m03/p9/s1","m03/p10/s1","m03/p10/s2","m03/p10/s3","m03/p10/s4","m03/p10/s5","m03/p11/s1","m03/p11/s2","m03/p11/s3","m03/p11/s4","m03/p11/s5","m03/p12/s1","m03/p12/s2","m03/p12/s3","m03/p12/s4","m03/p12/s5","m03/p12/s6","m03/p13/s1","m03/p14/s1","m03/p15/s1"],characters:26401}],t={pages:e,sources:n};export{t as default,e as pages,n as sources};

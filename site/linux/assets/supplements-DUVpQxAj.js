const e={"m02/interactive-basics/s1":{markdown:`# Everything is a file

Linux represents ordinary files, devices and many kernel interfaces as paths. Which path you open matters: a regular file stores bytes, while a device or virtual interface can produce or consume them.

Use /dev/null to discard output and /proc to read live system information where it is available. Device files and virtual files can behave differently from regular files.

$ echo discard > /dev/null; uname -s
Linux

$ stat -c %F /dev/null
character special file

$ cat /etc/hostname
web01`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Linux represents ordinary files, devices and many kernel interfaces as paths. Which path you open matters: a regular file stores bytes, while a device or virtual interface can produce or consume them.</p><p>Use <code>/dev/null</code> to discard output and <code>/proc</code> to read live system information where it is available. Device files and virtual files can behave differently from regular files.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ echo discard &gt; /dev/null; uname -s
Linux

$ stat -c %F /dev/null
character special file

$ cat /etc/hostname
web01</code></pre><p><a href="#/basics/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p1/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s1":{markdown:`# Pipes & redirection

A pipe connects the standard output of one program to the standard input of the next. Redirection connects a stream to a file: > replaces it, >> appends, < reads it and 2> captures standard error.

Operators are applied left to right, so >output 2>&1 sends both streams to the file. Check the intended destination before overwriting it.

$ cat events.log | grep ERROR > errors.txt

$ echo Reviewed >> todo.txt

$ ls absent.txt 2> failure.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A pipe connects the standard output of one program to the standard input of the next. Redirection connects a stream to a file: <code>&gt;</code> replaces it, <code>&gt;&gt;</code> appends, <code>&lt;</code> reads it and <code>2&gt;</code> captures standard error.</p><p>Operators are applied left to right, so <code>&gt;output 2&gt;&amp;1</code> sends both streams to the file. Check the intended destination before overwriting it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat events.log | grep ERROR &gt; errors.txt

$ echo Reviewed &gt;&gt; todo.txt

$ ls absent.txt 2&gt; failure.txt</code></pre><p><a href="#/commands/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s2":{markdown:`# Wildcards & quoting

Bash expands unquoted *, ? and bracket patterns into matching pathnames before launching a command. Hidden names need an explicit leading dot unless shell options say otherwise.

Quote a filename with spaces to pass one argument. Quoting a glob makes it literal. Verify the matches with a read-only command before using any wildcard to make changes.

$ cat ?.log
alpha
beta

$ cat "daily report.txt" > summary.txt

$ cat [ab].log > merged.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Bash expands unquoted <code>*</code>, <code>?</code> and bracket patterns into matching pathnames before launching a command. Hidden names need an explicit leading dot unless shell options say otherwise.</p><p>Quote a filename with spaces to pass one argument. Quoting a glob makes it literal. Verify the matches with a read-only command before using any wildcard to make changes.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat ?.log
alpha
beta

$ cat "daily report.txt" &gt; summary.txt

$ cat [ab].log &gt; merged.txt</code></pre><p><a href="#/commands/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p8/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s3":{markdown:`# Viewing files

head reads from the start and tail from the end. Use -n to choose the number of lines. Interactive less can page or search a large file without editing it.

In a real terminal use / to search in less and q to exit. The virtual lab returns the file text for inspection rather than running the full-screen pager.

$ head -n 2 events.log
BOOT
INFO started

$ tail -n 2 events.log > handoff.txt

$ less events.log
BOOT
INFO started
ERROR disk
ERROR network
READY`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>head</code> reads from the start and <code>tail</code> from the end. Use <code>-n</code> to choose the number of lines. Interactive <code>less</code> can page or search a large file without editing it.</p><p>In a real terminal use <kbd>/</kbd> to search in less and <kbd>q</kbd> to exit. The virtual lab returns the file text for inspection rather than running the full-screen pager.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ head -n 2 events.log
BOOT
INFO started

$ tail -n 2 events.log &gt; handoff.txt

$ less events.log
BOOT
INFO started
ERROR disk
ERROR network
READY</code></pre><p><a href="#/commands/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-commands/s4":{markdown:`# Chaining & shortcuts

&& runs the next command only after success, || only after failure, and ; regardless of the earlier exit status. The shell evaluates these operators using exit codes.

Create interactive shortcuts with alias. In a real Bash session, Tab completes names, Ctrl+C interrupts the foreground command, Ctrl+D sends end-of-input, and Ctrl+L clears the display.

$ mkdir build && cd build && pwd
/home/alex/build

$ alias summary='tail -n 2 events.log'
$ summary
ERROR network
READY

$ ls missing.txt || echo Missing > fallback.txt
! ls: cannot access 'missing.txt': No such file or directory`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>&amp;&amp;</code> runs the next command only after success, <code>||</code> only after failure, and <code>;</code> regardless of the earlier exit status. The shell evaluates these operators using exit codes.</p><p>Create interactive shortcuts with <code>alias</code>. In a real Bash session, Tab completes names, Ctrl+C interrupts the foreground command, Ctrl+D sends end-of-input, and Ctrl+L clears the display.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ mkdir build &amp;&amp; cd build &amp;&amp; pwd
/home/alex/build

$ alias summary='tail -n 2 events.log'
$ summary
ERROR network
READY

$ ls missing.txt || echo Missing &gt; fallback.txt
! ls: cannot access 'missing.txt': No such file or directory</code></pre><p><a href="#/commands/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p16/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s1":{markdown:`# Inspect: ls, stat & file

ls -l lists modes, owners and size. stat exposes exact metadata such as an inode and timestamps. file examines contents so a filename extension need not match the actual type.

Filesystem flags add another control. lsattr shows flags such as immutable and append-only on supported filesystems. Use chattr only on the intended file and with the appropriate privileges.

$ file run.txt
run.txt: script, ASCII text executable

$ ls -l owned.txt
$ stat -c %a owned.txt
644

$ sudo chattr +i owned.txt
$ lsattr owned.txt
----i---------e------- owned.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>ls -l</code> lists modes, owners and size. <code>stat</code> exposes exact metadata such as an inode and timestamps. <code>file</code> examines contents so a filename extension need not match the actual type.</p><p>Filesystem flags add another control. <code>lsattr</code> shows flags such as immutable and append-only on supported filesystems. Use <code>chattr</code> only on the intended file and with the appropriate privileges.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ file run.txt
run.txt: script, ASCII text executable

$ ls -l owned.txt
$ stat -c %a owned.txt
644

$ sudo chattr +i owned.txt
$ lsattr owned.txt
----i---------e------- owned.txt</code></pre><p><a href="#/files/4">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p4/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s2":{markdown:`## Editing on a Linux machine

Open an ordinary text file with \`nano notes-draft.txt\` or \`vim status.txt\`. Both editors work on a buffer. Saving writes the buffer to the selected path. Use copies in a scratch directory while you learn the controls.

| Editor | Make a change | Save and exit |
| --- | --- | --- |
| Nano | Type directly | Press Ctrl+O, confirm the name with Enter, then press Ctrl+X |
| Vim | Press i, then type | Press Esc, type :wq, then press Enter |

### Worked examples

Open \`nano notes-draft.txt\` in an empty scratch directory, type \`reviewed\`, and save. Verify with:

\`\`\`bash
cat notes-draft.txt
\`\`\`

Example output

\`\`\`text
reviewed
\`\`\`

Open \`vim status.txt\`, press i, type \`READY\`, then save with :wq from normal mode. Verify with:

\`\`\`bash
cat status.txt
\`\`\`

Example output

\`\`\`text
READY
\`\`\`

### Troubleshoot and verify

If the Vim command appears in the text, press Esc to return to normal mode. Use :q! only when you intend to discard unsaved changes. If either editor fails to save, check the path and permissions before retrying. On minimal Ubuntu, Debian, or RHEL-family images, check whether the required editor is installed with \`command -v nano\` or \`command -v vim\`.

### Summary and review

Save the file, then read it from the shell to confirm the result.

1. **Which Nano keys start the save?** Ctrl+O, followed by Enter to confirm the path.
2. **What returns Vim to normal mode?** Esc.
3. **How do you verify that the file was saved?** Read the file from the shell and compare its contents to what you typed.

[GNU Nano manual](https://www.nano-editor.org/dist/latest/nano.html) · [Vim reference manual](https://vimhelp.org/starting.txt.html)

## Virtual terminal exercises

These commands are fixtures for the course simulator. On Linux, Nano reads piped data when given a lone \`-\` instead of a filename. Use the interactive workflow above to edit an existing file.

Nano is a modeless editor: type to edit, Ctrl+O writes the file and Ctrl+X exits. In Vim, i enters insert mode and Esc returns to normal mode. :wq writes and exits.

Check the file after saving and use :q! in Vim to discard unintended changes. The virtual terminal supports basic open/save work and a deterministic batch form for automated checking.

\`\`\`text
$ printf '%s\\n' reviewed | nano notes-draft.txt

$ printf '%s\\n' READY | vim -es -c 'read /dev/stdin' -c '1delete' -c wq status.txt

$ printf '%s\\n' MODE=review | nano settings.env
\`\`\`

[Open the animated lesson and practice](#/files/5)

[Read the related syllabus reference](#/practice/theory/m02/p3/s1)
`,html:`<h3 id="theory-editing-on-a-linux-machine">Editing on a Linux machine</h3><p>Open an ordinary text file with <code>nano notes-draft.txt</code> or <code>vim status.txt</code>. Both editors work on a buffer. Saving writes the buffer to the selected path. Use copies in a scratch directory while you learn the controls.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Editor</th>
<th>Make a change</th>
<th>Save and exit</th>
</tr>
</thead>
<tbody><tr>
<td>Nano</td>
<td>Type directly</td>
<td>Press Ctrl+O, confirm the name with Enter, then press Ctrl+X</td>
</tr>
<tr>
<td>Vim</td>
<td>Press i, then type</td>
<td>Press Esc, type :wq, then press Enter</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-worked-examples">Worked examples</h4><p>Open <code>nano notes-draft.txt</code> in an empty scratch directory, type <code>reviewed</code>, and save. Verify with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat notes-draft.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>reviewed
</code></pre></figure>
<p>Open <code>vim status.txt</code>, press i, type <code>READY</code>, then save with :wq from normal mode. Verify with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat status.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>READY
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If the Vim command appears in the text, press Esc to return to normal mode. Use :q! only when you intend to discard unsaved changes. If either editor fails to save, check the path and permissions before retrying. On minimal Ubuntu, Debian, or RHEL-family images, check whether the required editor is installed with <code>command -v nano</code> or <code>command -v vim</code>.</p>
<h4 id="theory-summary-and-review">Summary and review</h4><p>Save the file, then read it from the shell to confirm the result.</p>
<ol>
<li><strong>Which Nano keys start the save?</strong> Ctrl+O, followed by Enter to confirm the path.</li>
<li><strong>What returns Vim to normal mode?</strong> Esc.</li>
<li><strong>How do you verify that the file was saved?</strong> Read the file from the shell and compare its contents to what you typed.</li>
</ol>
<p><a href="https://www.nano-editor.org/dist/latest/nano.html" target="_blank" rel="noopener noreferrer">GNU Nano manual</a> · <a href="https://vimhelp.org/starting.txt.html" target="_blank" rel="noopener noreferrer">Vim reference manual</a></p>
<h3 id="theory-virtual-terminal-exercises">Virtual terminal exercises</h3><p>These commands are fixtures for the course simulator. On Linux, Nano reads piped data when given a lone <code>-</code> instead of a filename. Use the interactive workflow above to edit an existing file.</p>
<p>Nano is a modeless editor: type to edit, Ctrl+O writes the file and Ctrl+X exits. In Vim, i enters insert mode and Esc returns to normal mode. :wq writes and exits.</p>
<p>Check the file after saving and use :q! in Vim to discard unintended changes. The virtual terminal supports basic open/save work and a deterministic batch form for automated checking.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>$ printf &#39;%s\\n&#39; reviewed | nano notes-draft.txt

$ printf &#39;%s\\n&#39; READY | vim -es -c &#39;read /dev/stdin&#39; -c &#39;1delete&#39; -c wq status.txt

$ printf &#39;%s\\n&#39; MODE=review | nano settings.env
</code></pre></figure>
<p><a href="#/files/5">Open the animated lesson and practice</a></p>
<p><a href="#/practice/theory/m02/p3/s1">Read the related syllabus reference</a></p>
`,headings:[{id:"theory-editing-on-a-linux-machine",label:"Editing on a Linux machine",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:3},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:3},{id:"theory-summary-and-review",label:"Summary and review",depth:3},{id:"theory-virtual-terminal-exercises",label:"Virtual terminal exercises",depth:2}]},"m02/interactive-files/s3":{markdown:`# Links: ln & ln -s

A hard link adds a pathname for an existing inode on the same filesystem. Both names address the same bytes, and removing one name leaves the other usable.

A symbolic link stores another path. A relative target is interpreted from the link’s directory. Removing or moving the target can leave the symbolic link dangling.

$ ln -s notes.txt current-note

$ ln notes.txt notes-alias
$ stat -c %h notes-alias
2

$ ln -sfn notes.txt current
$ cat current
buy milk
deploy at 5pm
call the bank`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A hard link adds a pathname for an existing inode on the same filesystem. Both names address the same bytes, and removing one name leaves the other usable.</p><p>A symbolic link stores another path. A relative target is interpreted from the link’s directory. Removing or moving the target can leave the symbolic link dangling.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ln -s notes.txt current-note

$ ln notes.txt notes-alias
$ stat -c %h notes-alias
2

$ ln -sfn notes.txt current
$ cat current
buy milk
deploy at 5pm
call the bank</code></pre><p><a href="#/files/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p9/s1">Read the related syllabus reference</a></p>`},"m02/interactive-files/s4":{markdown:`# Archive: tar & gzip

Tar bundles multiple paths and their metadata into one archive. Use tar -czf to create a gzip-compressed archive and tar -tzf to list it before extracting.

Gzip compresses a byte stream. -k keeps the original file. Extract untrusted archives in an isolated destination and review entries before writing them.

$ tar -czf project.tar.gz projects

$ gzip -k notes.txt

$ gzip -k notes.txt
$ gzip -dc notes.txt.gz > recovered.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Tar bundles multiple paths and their metadata into one archive. Use <code>tar -czf</code> to create a gzip-compressed archive and <code>tar -tzf</code> to list it before extracting.</p><p>Gzip compresses a byte stream. <code>-k</code> keeps the original file. Extract untrusted archives in an isolated destination and review entries before writing them.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ tar -czf project.tar.gz projects

$ gzip -k notes.txt

$ gzip -k notes.txt
$ gzip -dc notes.txt.gz &gt; recovered.txt</code></pre><p><a href="#/files/11">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m02/p14/s1">Read the related syllabus reference</a></p>`},"m02/core-files/s1":{markdown:`## Core concept

A project directory groups files under one path.

## How it works

A slash separates components and the shell resolves relative paths from its current directory.

## Syntax and worked examples

\`\`\`bash
pwd
\`\`\`

Example output

\`\`\`text
/home/alex
\`\`\`

\`\`\`bash
ls -A projects
\`\`\`

Example output

\`\`\`text
app
notes.txt
\`\`\`

## Troubleshoot and verify

Confirm the working directory before using a relative path.

## Summary

A project directory groups files under one path.

## Review with answers

1. **What does a relative path start from?** The current working directory.
2. **What should you expect from \`pwd\`?** /home/alex
3. **What should you check before or after trying this?** Confirm the working directory before using a relative path.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ls.1.html)
- [Related syllabus page](#/practice/theory/m02/overview/s1)
- [Open the animated lesson and practice](#/files/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A project directory groups files under one path.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A slash separates components and the shell resolves relative paths from its current directory.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -A projects
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>app
notes.txt
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Confirm the working directory before using a relative path.</p>
<h3 id="theory-summary">Summary</h3><p>A project directory groups files under one path.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does a relative path start from?</strong> The current working directory.</li>
<li><strong>What should you expect from <code>pwd</code>?</strong> /home/alex</li>
<li><strong>What should you check before or after trying this?</strong> Confirm the working directory before using a relative path.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ls.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/overview/s1">Related syllabus page</a></li>
<li><a href="#/files/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A project directory groups files under one path.","A slash separates components and the shell resolves relative paths from its current directory.","Confirm the working directory before using a relative path."],takeaway:"The current working directory."}},"m02/core-files/s2":{markdown:`## Core concept

mkdir creates directories for new work.

## How it works

-p creates missing parent directories and accepts an existing directory.

## Syntax and worked examples

\`\`\`bash
mkdir project
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
mkdir -p project/src && ls project
\`\`\`

Example output

\`\`\`text
src
\`\`\`

## Troubleshoot and verify

If mkdir reports permission denied, inspect the parent directory with ls -ld.

## Summary

mkdir creates directories for new work.

## Review with answers

1. **What happens if a parent is missing?** mkdir -p creates the missing parent directories.
2. **What should you expect from \`mkdir project\`?** [silent]
3. **What should you check before or after trying this?** If mkdir reports permission denied, inspect the parent directory with ls -ld.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/mkdir.1.html)
- [Related syllabus page](#/practice/theory/m02/p3/s3)
- [Open the animated lesson and practice](#/files/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>mkdir creates directories for new work.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-p creates missing parent directories and accepts an existing directory.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir project
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -p project/src &amp;&amp; ls project
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>src
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>If mkdir reports permission denied, inspect the parent directory with ls -ld.</p>
<h3 id="theory-summary">Summary</h3><p>mkdir creates directories for new work.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What happens if a parent is missing?</strong> mkdir -p creates the missing parent directories.</li>
<li><strong>What should you expect from <code>mkdir project</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> If mkdir reports permission denied, inspect the parent directory with ls -ld.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/mkdir.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p3/s3">Related syllabus page</a></li>
<li><a href="#/files/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["mkdir creates directories for new work.","-p creates missing parent directories and accepts an existing directory.","If mkdir reports permission denied, inspect the parent directory with ls -ld."],takeaway:"mkdir -p creates the missing parent directories."}},"m02/core-files/s3":{markdown:`## Core concept

touch updates access and modification timestamps. It also creates a missing file by default.

## How it works

-c skips missing files and -m changes only modification time.

## Syntax and worked examples

\`\`\`bash
touch todo.txt && wc -c < todo.txt
\`\`\`

Example output

\`\`\`text
0
\`\`\`

\`\`\`bash
touch -c absent.txt
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

## Troubleshoot and verify

An existing file keeps its contents. Verify the timestamp with stat or the size with wc -c.

## Summary

touch updates access and modification timestamps. It also creates a missing file by default.

## Review with answers

1. **Does touch empty an existing file?** No. It changes timestamps and leaves contents intact.
2. **What should you expect from \`touch todo.txt && wc -c < todo.txt\`?** 0
3. **What should you check before or after trying this?** An existing file keeps its contents. Verify the timestamp with stat or the size with wc -c.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/touch.1.html)
- [Related syllabus page](#/practice/theory/m02/p3/s1)
- [Open the animated lesson and practice](#/files/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>touch updates access and modification timestamps. It also creates a missing file by default.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-c skips missing files and -m changes only modification time.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch todo.txt &amp;&amp; wc -c &lt; todo.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch -c absent.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>An existing file keeps its contents. Verify the timestamp with stat or the size with wc -c.</p>
<h3 id="theory-summary">Summary</h3><p>touch updates access and modification timestamps. It also creates a missing file by default.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does touch empty an existing file?</strong> No. It changes timestamps and leaves contents intact.</li>
<li><strong>What should you expect from <code>touch todo.txt &amp;&amp; wc -c &lt; todo.txt</code>?</strong> 0</li>
<li><strong>What should you check before or after trying this?</strong> An existing file keeps its contents. Verify the timestamp with stat or the size with wc -c.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/touch.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p3/s1">Related syllabus page</a></li>
<li><a href="#/files/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["touch updates access and modification timestamps. It also creates a missing file by default.","-c skips missing files and -m changes only modification time.","An existing file keeps its contents. Verify the timestamp with stat or the size with wc -c."],takeaway:"No. It changes timestamps and leaves contents intact."}},"m02/core-files/s4":{markdown:`## Core concept

ls, stat and file answer different questions about a path.

## How it works

ls -l summarizes metadata, stat -c selects fields, and file inspects signatures and content.

## Syntax and worked examples

\`\`\`bash
stat -c %a owned.txt
\`\`\`

Example output

\`\`\`text
644
\`\`\`

\`\`\`bash
file --brief report.txt
\`\`\`

Example output

\`\`\`text
ASCII text
\`\`\`

## Troubleshoot and verify

A filename extension does not establish the file type. Quote paths with spaces.

## Summary

ls, stat and file answer different questions about a path.

## Review with answers

1. **Which tool examines the contents to infer file type?** file checks signatures and content.
2. **What should you expect from \`stat -c %a owned.txt\`?** 644
3. **What should you check before or after trying this?** A filename extension does not establish the file type. Quote paths with spaces.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/stat.1.html)
- [Related syllabus page](#/practice/theory/m02/interactive-files/s1)
- [Open the animated lesson and practice](#/files/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>ls, stat and file answer different questions about a path.</p>
<h3 id="theory-how-it-works">How it works</h3><p>ls -l summarizes metadata, stat -c selects fields, and file inspects signatures and content.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c %a owned.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>644
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>file --brief report.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ASCII text
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>A filename extension does not establish the file type. Quote paths with spaces.</p>
<h3 id="theory-summary">Summary</h3><p>ls, stat and file answer different questions about a path.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which tool examines the contents to infer file type?</strong> file checks signatures and content.</li>
<li><strong>What should you expect from <code>stat -c %a owned.txt</code>?</strong> 644</li>
<li><strong>What should you check before or after trying this?</strong> A filename extension does not establish the file type. Quote paths with spaces.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/stat.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/interactive-files/s1">Related syllabus page</a></li>
<li><a href="#/files/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["ls, stat and file answer different questions about a path.","ls -l summarizes metadata, stat -c selects fields, and file inspects signatures and content.","A filename extension does not establish the file type. Quote paths with spaces."],takeaway:"file checks signatures and content."}},"m02/core-files/s5":{markdown:`## Core concept

Nano and Vim edit text in a buffer before writing it to disk.

## How it works

Nano accepts text directly. Vim starts in Normal mode. Press i to insert text and Esc to return to Normal mode.

## Syntax and worked examples

\`\`\`bash
nano notes.txt
\`\`\`

Example output

\`\`\`text
[opens editor]
\`\`\`

\`\`\`bash
vim status.txt
\`\`\`

Example output

\`\`\`text
[opens editor]
\`\`\`

## Troubleshoot and verify

Use Ctrl+O, Enter, Ctrl+X in Nano or :wq in Vim. Verify the saved file with cat. Practise on copies.

## Summary

Nano and Vim edit text in a buffer before writing it to disk.

## Review with answers

1. **How do you get back to Vim’s Normal mode?** Press Esc.
2. **What should you expect from \`nano notes.txt\`?** [opens editor]
3. **What should you check before or after trying this?** Use Ctrl+O, Enter, Ctrl+X in Nano or :wq in Vim. Verify the saved file with cat. Practise on copies.

## References

- [Official documentation](https://www.nano-editor.org/dist/latest/nano.html)
- [Related syllabus page](#/practice/theory/m02/interactive-files/s2)
- [Open the animated lesson and practice](#/files/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Nano and Vim edit text in a buffer before writing it to disk.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Nano accepts text directly. Vim starts in Normal mode. Press i to insert text and Esc to return to Normal mode.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nano notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[opens editor]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>vim status.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[opens editor]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use Ctrl+O, Enter, Ctrl+X in Nano or :wq in Vim. Verify the saved file with cat. Practise on copies.</p>
<h3 id="theory-summary">Summary</h3><p>Nano and Vim edit text in a buffer before writing it to disk.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you get back to Vim’s Normal mode?</strong> Press Esc.</li>
<li><strong>What should you expect from <code>nano notes.txt</code>?</strong> [opens editor]</li>
<li><strong>What should you check before or after trying this?</strong> Use Ctrl+O, Enter, Ctrl+X in Nano or :wq in Vim. Verify the saved file with cat. Practise on copies.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.nano-editor.org/dist/latest/nano.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/interactive-files/s2">Related syllabus page</a></li>
<li><a href="#/files/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Nano and Vim edit text in a buffer before writing it to disk.","Nano accepts text directly. Vim starts in Normal mode. Press i to insert text and Esc to return to Normal mode.","Use Ctrl+O, Enter, Ctrl+X in Nano or :wq in Vim. Verify the saved file with cat. Practise on copies."],takeaway:"Press Esc."}},"m02/core-files/s6":{markdown:`## Core concept

cp creates a copy of the source at a destination.

## How it works

Use -i to prompt before overwriting and -R to copy a directory tree.

## Syntax and worked examples

\`\`\`bash
cp -i draft.txt backup.txt
\`\`\`

Example output

\`\`\`text
[silent if backup.txt is new]
\`\`\`

\`\`\`bash
cp -R src src-backup && ls src-backup
\`\`\`

Example output

\`\`\`text
main.c
\`\`\`

## Troubleshoot and verify

The destination may be overwritten. Verify copies with cmp and confirm destination paths before using -R.

## Summary

cp creates a copy of the source at a destination.

## Review with answers

1. **How do you request a prompt before a copy overwrites a file?** Use cp -i.
2. **What should you expect from \`cp -i draft.txt backup.txt\`?** [silent if backup.txt is new]
3. **What should you check before or after trying this?** The destination may be overwritten. Verify copies with cmp and confirm destination paths before using -R.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/cp.1.html)
- [Related syllabus page](#/practice/theory/m02/p5/s1)
- [Open the animated lesson and practice](#/files/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>cp creates a copy of the source at a destination.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use -i to prompt before overwriting and -R to copy a directory tree.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -i draft.txt backup.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent if backup.txt is new]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cp -R src src-backup &amp;&amp; ls src-backup
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>main.c
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>The destination may be overwritten. Verify copies with cmp and confirm destination paths before using -R.</p>
<h3 id="theory-summary">Summary</h3><p>cp creates a copy of the source at a destination.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you request a prompt before a copy overwrites a file?</strong> Use cp -i.</li>
<li><strong>What should you expect from <code>cp -i draft.txt backup.txt</code>?</strong> [silent if backup.txt is new]</li>
<li><strong>What should you check before or after trying this?</strong> The destination may be overwritten. Verify copies with cmp and confirm destination paths before using -R.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/cp.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p5/s1">Related syllabus page</a></li>
<li><a href="#/files/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["cp creates a copy of the source at a destination.","Use -i to prompt before overwriting and -R to copy a directory tree.","The destination may be overwritten. Verify copies with cmp and confirm destination paths before using -R."],takeaway:"Use cp -i."}},"m02/core-files/s7":{markdown:`## Core concept

mv changes a name or moves a path.

## How it works

On one filesystem mv can rename an entry. Across filesystems it usually copies and then removes the source.

## Syntax and worked examples

\`\`\`bash
mv -i draft.txt final.txt
\`\`\`

Example output

\`\`\`text
[silent if final.txt is new]
\`\`\`

\`\`\`bash
ls final.txt
\`\`\`

Example output

\`\`\`text
final.txt
\`\`\`

## Troubleshoot and verify

Inspect the destination before moving. -i prompts before overwriting, and a directory target normally receives the source inside it.

## Summary

mv changes a name or moves a path.

## Review with answers

1. **Can moving between filesystems involve a copy?** Yes. mv usually copies and then removes the source.
2. **What should you expect from \`mv -i draft.txt final.txt\`?** [silent if final.txt is new]
3. **What should you check before or after trying this?** Inspect the destination before moving. -i prompts before overwriting, and a directory target normally receives the source inside it.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/mv.1.html)
- [Related syllabus page](#/practice/theory/m02/p6/s1)
- [Open the animated lesson and practice](#/files/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>mv changes a name or moves a path.</p>
<h3 id="theory-how-it-works">How it works</h3><p>On one filesystem mv can rename an entry. Across filesystems it usually copies and then removes the source.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mv -i draft.txt final.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent if final.txt is new]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls final.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>final.txt
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Inspect the destination before moving. -i prompts before overwriting, and a directory target normally receives the source inside it.</p>
<h3 id="theory-summary">Summary</h3><p>mv changes a name or moves a path.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Can moving between filesystems involve a copy?</strong> Yes. mv usually copies and then removes the source.</li>
<li><strong>What should you expect from <code>mv -i draft.txt final.txt</code>?</strong> [silent if final.txt is new]</li>
<li><strong>What should you check before or after trying this?</strong> Inspect the destination before moving. -i prompts before overwriting, and a directory target normally receives the source inside it.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/mv.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p6/s1">Related syllabus page</a></li>
<li><a href="#/files/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["mv changes a name or moves a path.","On one filesystem mv can rename an entry. Across filesystems it usually copies and then removes the source.","Inspect the destination before moving. -i prompts before overwriting, and a directory target normally receives the source inside it."],takeaway:"Yes. mv usually copies and then removes the source."}},"m02/core-files/s8":{markdown:`## Core concept

A hard link is another name for one inode. A symbolic link stores another path.

## How it works

ln creates a hard link. ln -s creates a symbolic link. Relative symlink targets are interpreted from the link’s directory.

## Syntax and worked examples

\`\`\`bash
ln notes.txt notes-copy && stat -c %h notes.txt
\`\`\`

Example output

\`\`\`text
2
\`\`\`

\`\`\`bash
ln -s notes.txt current && readlink current
\`\`\`

Example output

\`\`\`text
notes.txt
\`\`\`

## Troubleshoot and verify

Hard links generally cannot cross filesystem boundaries. Check symlinks with readlink and confirm the target exists.

## Summary

A hard link is another name for one inode. A symbolic link stores another path.

## Review with answers

1. **Where is a relative symlink target interpreted from?** The directory containing the link.
2. **What should you expect from \`ln notes.txt notes-copy && stat -c %h notes.txt\`?** 2
3. **What should you check before or after trying this?** Hard links generally cannot cross filesystem boundaries. Check symlinks with readlink and confirm the target exists.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ln.1.html)
- [Related syllabus page](#/practice/theory/m02/interactive-files/s3)
- [Open the animated lesson and practice](#/files/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A hard link is another name for one inode. A symbolic link stores another path.</p>
<h3 id="theory-how-it-works">How it works</h3><p>ln creates a hard link. ln -s creates a symbolic link. Relative symlink targets are interpreted from the link’s directory.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ln notes.txt notes-copy &amp;&amp; stat -c %h notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>2
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ln -s notes.txt current &amp;&amp; readlink current
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>notes.txt
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Hard links generally cannot cross filesystem boundaries. Check symlinks with readlink and confirm the target exists.</p>
<h3 id="theory-summary">Summary</h3><p>A hard link is another name for one inode. A symbolic link stores another path.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Where is a relative symlink target interpreted from?</strong> The directory containing the link.</li>
<li><strong>What should you expect from <code>ln notes.txt notes-copy &amp;&amp; stat -c %h notes.txt</code>?</strong> 2</li>
<li><strong>What should you check before or after trying this?</strong> Hard links generally cannot cross filesystem boundaries. Check symlinks with readlink and confirm the target exists.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ln.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/interactive-files/s3">Related syllabus page</a></li>
<li><a href="#/files/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A hard link is another name for one inode. A symbolic link stores another path.","ln creates a hard link. ln -s creates a symbolic link. Relative symlink targets are interpreted from the link’s directory.","Hard links generally cannot cross filesystem boundaries. Check symlinks with readlink and confirm the target exists."],takeaway:"The directory containing the link."}},"m02/core-files/s9":{markdown:`## Core concept

rm removes directory entries. The normal command-line workflow has no undo.

## How it works

-i prompts before removal. -r descends into directories. -- stops option parsing.

## Syntax and worked examples

\`\`\`bash
rm -i -- draft.txt
\`\`\`

Example output

\`\`\`text
rm: remove regular file 'draft.txt'?
\`\`\`

\`\`\`bash
ls -- backup.txt
\`\`\`

Example output

\`\`\`text
backup.txt
\`\`\`

## Troubleshoot and verify

Confirm the exact path. Keep a backup, and do not use recursive removal on an unfamiliar path.

## Summary

rm removes directory entries. The normal command-line workflow has no undo.

## Review with answers

1. **What does -- do for rm?** It ends option parsing, so a name beginning with a dash is treated as a path.
2. **What should you expect from \`rm -i -- draft.txt\`?** rm: remove regular file 'draft.txt'?
3. **What should you check before or after trying this?** Confirm the exact path. Keep a backup, and do not use recursive removal on an unfamiliar path.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/rm.1.html)
- [Related syllabus page](#/practice/theory/m02/p7/s1)
- [Open the animated lesson and practice](#/files/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>rm removes directory entries. The normal command-line workflow has no undo.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-i prompts before removal. -r descends into directories. -- stops option parsing.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm -i -- draft.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rm: remove regular file &#39;draft.txt&#39;?
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -- backup.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>backup.txt
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Confirm the exact path. Keep a backup, and do not use recursive removal on an unfamiliar path.</p>
<h3 id="theory-summary">Summary</h3><p>rm removes directory entries. The normal command-line workflow has no undo.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does -- do for rm?</strong> It ends option parsing, so a name beginning with a dash is treated as a path.</li>
<li><strong>What should you expect from <code>rm -i -- draft.txt</code>?</strong> rm: remove regular file &#39;draft.txt&#39;?</li>
<li><strong>What should you check before or after trying this?</strong> Confirm the exact path. Keep a backup, and do not use recursive removal on an unfamiliar path.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/rm.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p7/s1">Related syllabus page</a></li>
<li><a href="#/files/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["rm removes directory entries. The normal command-line workflow has no undo.","-i prompts before removal. -r descends into directories. -- stops option parsing.","Confirm the exact path. Keep a backup, and do not use recursive removal on an unfamiliar path."],takeaway:"It ends option parsing, so a name beginning with a dash is treated as a path."}},"m02/core-files/s10":{markdown:`## Core concept

find walks a directory tree and applies tests to each entry.

## How it works

-type f chooses regular files. -name checks the basename. Quote patterns so find receives them unchanged.

## Syntax and worked examples

\`\`\`bash
find ./src -type f -name '*.c'
\`\`\`

Example output

\`\`\`text
./src/main.c
\`\`\`

\`\`\`bash
find ./src -type d
\`\`\`

Example output

\`\`\`text
./src
\`\`\`

## Troubleshoot and verify

Preview results without any action that changes files. Check the starting directory if paths are missing.

## Summary

find walks a directory tree and applies tests to each entry.

## Review with answers

1. **Why quote a find name pattern?** Quoting keeps the shell from expanding it before find receives it.
2. **What should you expect from \`find ./src -type f -name '*.c'\`?** ./src/main.c
3. **What should you check before or after trying this?** Preview results without any action that changes files. Check the starting directory if paths are missing.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/find.1.html)
- [Related syllabus page](#/practice/theory/m02/p8/s1)
- [Open the animated lesson and practice](#/files/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>find walks a directory tree and applies tests to each entry.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-type f chooses regular files. -name checks the basename. Quote patterns so find receives them unchanged.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find ./src -type f -name &#39;*.c&#39;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>./src/main.c
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find ./src -type d
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>./src
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Preview results without any action that changes files. Check the starting directory if paths are missing.</p>
<h3 id="theory-summary">Summary</h3><p>find walks a directory tree and applies tests to each entry.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why quote a find name pattern?</strong> Quoting keeps the shell from expanding it before find receives it.</li>
<li><strong>What should you expect from <code>find ./src -type f -name &#39;*.c&#39;</code>?</strong> ./src/main.c</li>
<li><strong>What should you check before or after trying this?</strong> Preview results without any action that changes files. Check the starting directory if paths are missing.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/find.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p8/s1">Related syllabus page</a></li>
<li><a href="#/files/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["find walks a directory tree and applies tests to each entry.","-type f chooses regular files. -name checks the basename. Quote patterns so find receives them unchanged.","Preview results without any action that changes files. Check the starting directory if paths are missing."],takeaway:"Quoting keeps the shell from expanding it before find receives it."}},"m02/core-files/s11":{markdown:`## Core concept

Tar bundles files into an archive. Gzip compresses a byte stream.

## How it works

tar -czf creates a gzip archive and -tzf lists its entries. In gzip, -k keeps the input.

## Syntax and worked examples

\`\`\`bash
tar -czf project.tgz project
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
tar -tzf project.tgz
\`\`\`

Example output

\`\`\`text
project/
project/README.md
\`\`\`

## Troubleshoot and verify

Check the contents before extracting. Untrusted archives belong in an empty isolated directory.

## Summary

Tar bundles files into an archive. Gzip compresses a byte stream.

## Review with answers

1. **Which tar option combination lists a gzip-compressed archive?** Use tar -tzf followed by the archive path.
2. **What should you expect from \`tar -czf project.tgz project\`?** [silent]
3. **What should you check before or after trying this?** Check the contents before extracting. Untrusted archives belong in an empty isolated directory.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/tar.1.html)
- [Related syllabus page](#/practice/theory/m02/interactive-files/s4)
- [Open the animated lesson and practice](#/files/11)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Tar bundles files into an archive. Gzip compresses a byte stream.</p>
<h3 id="theory-how-it-works">How it works</h3><p>tar -czf creates a gzip archive and -tzf lists its entries. In gzip, -k keeps the input.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tar -czf project.tgz project
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tar -tzf project.tgz
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>project/
project/README.md
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check the contents before extracting. Untrusted archives belong in an empty isolated directory.</p>
<h3 id="theory-summary">Summary</h3><p>Tar bundles files into an archive. Gzip compresses a byte stream.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which tar option combination lists a gzip-compressed archive?</strong> Use tar -tzf followed by the archive path.</li>
<li><strong>What should you expect from <code>tar -czf project.tgz project</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Check the contents before extracting. Untrusted archives belong in an empty isolated directory.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/tar.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/interactive-files/s4">Related syllabus page</a></li>
<li><a href="#/files/11">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Tar bundles files into an archive. Gzip compresses a byte stream.","tar -czf creates a gzip archive and -tzf lists its entries. In gzip, -k keeps the input.","Check the contents before extracting. Untrusted archives belong in an empty isolated directory."],takeaway:"Use tar -tzf followed by the archive path."}},"m02/core-files/s12":{markdown:`## Core concept

Work through a project by checking where you are, creating needed paths and verifying each change.

## How it works

Use mkdir -p for parents and find to inspect the result. Keep a copy before renaming or removing files.

## Syntax and worked examples

\`\`\`bash
mkdir -p project/src
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
find project -type d
\`\`\`

Example output

\`\`\`text
project
project/src
\`\`\`

## Troubleshoot and verify

When a relative path fails, start with pwd. Confirm both the source and destination before changing a file.

## Summary

Work through a project by checking where you are, creating needed paths and verifying each change.

## Review with answers

1. **How do you verify that the project tree exists?** List it with find and check the expected directories.
2. **What should you expect from \`mkdir -p project/src\`?** [silent]
3. **What should you check before or after trying this?** When a relative path fails, start with pwd. Confirm both the source and destination before changing a file.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/find.1.html)
- [Related syllabus page](#/practice/theory/m02/p14/s1)
- [Open the animated lesson and practice](#/files/12)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Work through a project by checking where you are, creating needed paths and verifying each change.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use mkdir -p for parents and find to inspect the result. Keep a copy before renaming or removing files.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -p project/src
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>find project -type d
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>project
project/src
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>When a relative path fails, start with pwd. Confirm both the source and destination before changing a file.</p>
<h3 id="theory-summary">Summary</h3><p>Work through a project by checking where you are, creating needed paths and verifying each change.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you verify that the project tree exists?</strong> List it with find and check the expected directories.</li>
<li><strong>What should you expect from <code>mkdir -p project/src</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> When a relative path fails, start with pwd. Confirm both the source and destination before changing a file.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/find.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m02/p14/s1">Related syllabus page</a></li>
<li><a href="#/files/12">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Work through a project by checking where you are, creating needed paths and verifying each change.","Use mkdir -p for parents and find to inspect the result. Keep a copy before renaming or removing files.","When a relative path fails, start with pwd. Confirm both the source and destination before changing a file."],takeaway:"List it with find and check the expected directories."}}},t={"m01/interactive-basics/s2":{markdown:`# Users & privileges

Your shell commonly uses $ for a regular prompt and # for a root prompt, but the prompt is configurable. Check the effective UID with id -u. UID 0 is root.

sudo attempts an authorized command as another user, root by default. Run the smallest necessary command and return to ordinary privileges for everything else.

$ id -u
1000

$ sudo id -u
0

$ sudo cat /root/maintenance.txt
maintenance approved`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Your shell commonly uses <code>$</code> for a regular prompt and <code>#</code> for a root prompt, but the prompt is configurable. Check the effective UID with <code>id -u</code>. UID 0 is root.</p><p><code>sudo</code> attempts an authorized command as another user, root by default. Run the smallest necessary command and return to ordinary privileges for everything else.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ id -u
1000

$ sudo id -u
0

$ sudo cat /root/maintenance.txt
maintenance approved</code></pre><p><a href="#/basics/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p8/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s1":{markdown:`# Account files

/etc/passwd records names, UID, primary GID, home and login shell. /etc/group maps group names to GIDs and lists supplementary members. NSS can also look up accounts from external directories.

/etc/shadow stores password-aging data and password hashes or lock markers. Ordinary readers should use getent passwd or passwd -S for the account fields they actually need.

$ getent passwd mei
mei:x:1201:1201::/home/mei:/bin/bash

$ stat -c %a /etc/shadow
640

$ getent group dev
dev:x:2300:mei`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/etc/passwd</code> records names, UID, primary GID, home and login shell. <code>/etc/group</code> maps group names to GIDs and lists supplementary members. NSS can also look up accounts from external directories.</p><p><code>/etc/shadow</code> stores password-aging data and password hashes or lock markers. Ordinary readers should use <code>getent passwd</code> or <code>passwd -S</code> for the account fields they actually need.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ getent passwd mei
mei:x:1201:1201::/home/mei:/bin/bash

$ stat -c %a /etc/shadow
640

$ getent group dev
dev:x:2300:mei</code></pre><p><a href="#/users/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p5/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s2":{markdown:`# sudo & sudoers

Sudo evaluates policy before running a command. Keep administration commands narrow and review the exact user, target identity and command in the policy.

Use visudo to edit in production and visudo -c to validate. For isolated drop-ins use -f to check a named file as well as reviewing how the main file includes it.

$ sudo visudo -c
/etc/sudoers: parsed OK

$ sudo id -u
0

$ printf '%s\\n' 'mei ALL=(root) /usr/bin/id' | sudo tee /etc/sudoers.d/40-lab
$ sudo visudo -c -f /etc/sudoers.d/40-lab
/etc/sudoers.d/40-lab: parsed OK`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Sudo evaluates policy before running a command. Keep administration commands narrow and review the exact user, target identity and command in the policy.</p><p>Use <code>visudo</code> to edit in production and <code>visudo -c</code> to validate. For isolated drop-ins use <code>-f</code> to check a named file as well as reviewing how the main file includes it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo visudo -c
/etc/sudoers: parsed OK

$ sudo id -u
0

$ printf '%s\\n' 'mei ALL=(root) /usr/bin/id' | sudo tee /etc/sudoers.d/40-lab
$ sudo visudo -c -f /etc/sudoers.d/40-lab
/etc/sudoers.d/40-lab: parsed OK</code></pre><p><a href="#/users/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p8/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s3":{markdown:`# Password aging: chage

Use chage -l to inspect local password aging, -M for the maximum age and -W for the warning period.

chage -d 0 sets the last change date to force a password change on the next eligible login. An absolute account expiry date controls the account independently.

$ sudo chage -M 90 mei

$ sudo chage -W 7 mei

$ sudo chage -M 60 -W 14 mei`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Use <code>chage -l</code> to inspect local password aging, <code>-M</code> for the maximum age and <code>-W</code> for the warning period.</p><p><code>chage -d 0</code> sets the last change date to force a password change on the next eligible login. An absolute account expiry date controls the account independently.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo chage -M 90 mei

$ sudo chage -W 7 mei

$ sudo chage -M 60 -W 14 mei</code></pre><p><a href="#/users/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p6/s1">Read the related syllabus reference</a></p>`},"m01/interactive-users/s4":{markdown:`# Service accounts & nologin

Give a daemon its own account to isolate files and privileges. An account can own application files and run a supervised process while using nologin as its login shell.

Check the account with getent passwd. Choose a home only if the application needs one. A shell that blocks logins does not remove ownership or stop a service.

$ sudo useradd -r -s /usr/sbin/nologin reports

$ sudo useradd -r -d /opt/metrics -s /usr/sbin/nologin metrics

$ sudo usermod -s /usr/sbin/nologin collector`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Give a daemon its own account to isolate files and privileges. An account can own application files and run a supervised process while using <code>nologin</code> as its login shell.</p><p>Check the account with <code>getent passwd</code>. Choose a home only if the application needs one. A shell that blocks logins does not remove ownership or stop a service.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo useradd -r -s /usr/sbin/nologin reports

$ sudo useradd -r -d /opt/metrics -s /usr/sbin/nologin metrics

$ sudo usermod -s /usr/sbin/nologin collector</code></pre><p><a href="#/users/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p10/s1">Read the related syllabus reference</a></p>`},"m01/interactive-groups/s1":{markdown:`# Group files, id & groups

/etc/group stores each group’s name, numeric identifier and supplementary member list. A user’s primary GID comes from the passwd record and can be absent from the group member list.

groups lists names and id also reports numeric IDs. With a username argument they query the account database. With no username they inspect the running session credentials.

$ getent group dev
dev:x:2300:mei

$ id mei
uid=1201(mei) gid=1201(mei) groups=1201(mei),2300(dev)

$ groups mei
mei : mei dev`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/etc/group</code> stores each group’s name, numeric identifier and supplementary member list. A user’s primary GID comes from the passwd record and can be absent from the group member list.</p><p><code>groups</code> lists names and <code>id</code> also reports numeric IDs. With a username argument they query the account database. With no username they inspect the running session credentials.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ getent group dev
dev:x:2300:mei

$ id mei
uid=1201(mei) gid=1201(mei) groups=1201(mei),2300(dev)

$ groups mei
mei : mei dev</code></pre><p><a href="#/groups/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p5/s1">Read the related syllabus reference</a></p>`},"m01/interactive-groups/s2":{markdown:`# gpasswd & newgrp

gpasswd -a USER GROUP adds supplementary membership and -d removes it. An already running process keeps its credentials when the account database changes.

Open a new login or use newgrp GROUP to start a shell whose effective group is the selected group. Verify it with id -gn.

$ sudo gpasswd -a alex dev
Adding user alex to group dev

$ sudo gpasswd -d mei dev
Removing user mei from group dev

$ sudo gpasswd -a alex dev
$ newgrp dev
$ id -gn
dev`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>gpasswd -a USER GROUP</code> adds supplementary membership and <code>-d</code> removes it. An already running process keeps its credentials when the account database changes.</p><p>Open a new login or use <code>newgrp GROUP</code> to start a shell whose effective group is the selected group. Verify it with <code>id -gn</code>.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo gpasswd -a alex dev
Adding user alex to group dev

$ sudo gpasswd -d mei dev
Removing user mei from group dev

$ sudo gpasswd -a alex dev
$ newgrp dev
$ id -gn
dev</code></pre><p><a href="#/groups/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m01/p4/s1">Read the related syllabus reference</a></p>`},"m01/core-users/s1":{markdown:`## Core concept

A Linux account gives a person or service an identity.

## How it works

The UID distinguishes an account to the kernel. A passwd record also stores a primary GID, home directory and shell.

## Syntax and worked examples

\`\`\`bash
id -u
\`\`\`

Example output

\`\`\`text
1000
\`\`\`

\`\`\`bash
getent passwd alex
\`\`\`

Example output

\`\`\`text
alex:x:1000:1000:Alex:/home/alex:/bin/bash
\`\`\`

## Troubleshoot and verify

Use getent to query account records through the configured name service.

## Summary

A Linux account gives a person or service an identity.

## Review with answers

1. **What is a UID?** It is the number identifying an account to the kernel.
2. **What should you expect from \`id -u\`?** 1000
3. **What should you check before or after trying this?** Use getent to query account records through the configured name service.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/passwd.5.html)
- [Related syllabus page](#/practice/theory/m01/p1/s1)
- [Open the animated lesson and practice](#/users/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A Linux account gives a person or service an identity.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The UID distinguishes an account to the kernel. A passwd record also stores a primary GID, home directory and shell.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -u
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1000
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex:x:1000:1000:Alex:/home/alex:/bin/bash
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use getent to query account records through the configured name service.</p>
<h3 id="theory-summary">Summary</h3><p>A Linux account gives a person or service an identity.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What is a UID?</strong> It is the number identifying an account to the kernel.</li>
<li><strong>What should you expect from <code>id -u</code>?</strong> 1000</li>
<li><strong>What should you check before or after trying this?</strong> Use getent to query account records through the configured name service.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man5/passwd.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p1/s1">Related syllabus page</a></li>
<li><a href="#/users/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A Linux account gives a person or service an identity.","The UID distinguishes an account to the kernel. A passwd record also stores a primary GID, home directory and shell.","Use getent to query account records through the configured name service."],takeaway:"It is the number identifying an account to the kernel."}},"m01/core-users/s2":{markdown:`## Core concept

The local passwd file stores account details. Shadow holds protected password and aging information.

## How it works

A passwd entry has seven colon-separated fields. An x normally indicates that authentication information is stored separately.

## Syntax and worked examples

\`\`\`bash
getent passwd alex
\`\`\`

Example output

\`\`\`text
alex:x:1000:1000:Alex:/home/alex:/bin/bash
\`\`\`

\`\`\`bash
id -gn alex
\`\`\`

Example output

\`\`\`text
alex
\`\`\`

## Troubleshoot and verify

Use supported account tools to make changes. Never copy real shadow hashes into logs or support requests.

## Summary

The local passwd file stores account details. Shadow holds protected password and aging information.

## Review with answers

1. **Which record field identifies the primary group?** The GID field in the passwd record.
2. **What should you expect from \`getent passwd alex\`?** alex:x:1000:1000:Alex:/home/alex:/bin/bash
3. **What should you check before or after trying this?** Use supported account tools to make changes. Never copy real shadow hashes into logs or support requests.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/shadow.5.html)
- [Related syllabus page](#/practice/theory/m01/interactive-users/s1)
- [Open the animated lesson and practice](#/users/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>The local passwd file stores account details. Shadow holds protected password and aging information.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A passwd entry has seven colon-separated fields. An x normally indicates that authentication information is stored separately.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex:x:1000:1000:Alex:/home/alex:/bin/bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -gn alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use supported account tools to make changes. Never copy real shadow hashes into logs or support requests.</p>
<h3 id="theory-summary">Summary</h3><p>The local passwd file stores account details. Shadow holds protected password and aging information.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which record field identifies the primary group?</strong> The GID field in the passwd record.</li>
<li><strong>What should you expect from <code>getent passwd alex</code>?</strong> alex:x:1000:1000:Alex:/home/alex:/bin/bash</li>
<li><strong>What should you check before or after trying this?</strong> Use supported account tools to make changes. Never copy real shadow hashes into logs or support requests.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man5/shadow.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-users/s1">Related syllabus page</a></li>
<li><a href="#/users/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["The local passwd file stores account details. Shadow holds protected password and aging information.","A passwd entry has seven colon-separated fields. An x normally indicates that authentication information is stored separately.","Use supported account tools to make changes. Never copy real shadow hashes into logs or support requests."],takeaway:"The GID field in the passwd record."}},"m01/core-users/s3":{markdown:`## Core concept

useradd creates a local account.

## How it works

-m requests a home directory. -s selects a login shell. Defaults depend on local configuration.

## Syntax and worked examples

\`\`\`bash
sudo useradd -m -s /bin/bash trainee
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent passwd trainee
\`\`\`

Example output

\`\`\`text
trainee:x:1001:1001::/home/trainee:/bin/bash
\`\`\`

## Troubleshoot and verify

Create accounts only on authorized systems. Debian and Ubuntu also commonly provide the adduser frontend. Check the new record and home.

## Summary

useradd creates a local account.

## Review with answers

1. **Does useradd always create a home directory?** No. Use -m to request one explicitly.
2. **What should you expect from \`sudo useradd -m -s /bin/bash trainee\`?** [silent]
3. **What should you check before or after trying this?** Create accounts only on authorized systems. Debian and Ubuntu also commonly provide the adduser frontend. Check the new record and home.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/useradd.8.html)
- [Related syllabus page](#/practice/theory/m01/p2/s1)
- [Open the animated lesson and practice](#/users/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>useradd creates a local account.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-m requests a home directory. -s selects a login shell. Defaults depend on local configuration.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd -m -s /bin/bash trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>trainee:x:1001:1001::/home/trainee:/bin/bash
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Create accounts only on authorized systems. Debian and Ubuntu also commonly provide the adduser frontend. Check the new record and home.</p>
<h3 id="theory-summary">Summary</h3><p>useradd creates a local account.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does useradd always create a home directory?</strong> No. Use -m to request one explicitly.</li>
<li><strong>What should you expect from <code>sudo useradd -m -s /bin/bash trainee</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Create accounts only on authorized systems. Debian and Ubuntu also commonly provide the adduser frontend. Check the new record and home.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/useradd.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p2/s1">Related syllabus page</a></li>
<li><a href="#/users/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["useradd creates a local account.","-m requests a home directory. -s selects a login shell. Defaults depend on local configuration.","Create accounts only on authorized systems. Debian and Ubuntu also commonly provide the adduser frontend. Check the new record and home."],takeaway:"No. Use -m to request one explicitly."}},"m01/core-users/s4":{markdown:`## Core concept

su starts a shell or command under another user identity.

## How it works

su - starts a login shell with the target user’s login environment. Without the dash the environment differs.

## Syntax and worked examples

\`\`\`bash
su - trainee
\`\`\`

Example output

\`\`\`text
[login shell after authorization]
\`\`\`

\`\`\`bash
id -un
\`\`\`

Example output

\`\`\`text
trainee
\`\`\`

## Troubleshoot and verify

Check who you are before every privileged operation. Type exit to return to the original shell.

## Summary

su starts a shell or command under another user identity.

## Review with answers

1. **What does the dash in su - request?** A login shell for the target account.
2. **What should you expect from \`su - trainee\`?** [login shell after authorization]
3. **What should you check before or after trying this?** Check who you are before every privileged operation. Type exit to return to the original shell.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/su.1.html)
- [Related syllabus page](#/practice/theory/m01/p8/s2)
- [Open the animated lesson and practice](#/users/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>su starts a shell or command under another user identity.</p>
<h3 id="theory-how-it-works">How it works</h3><p>su - starts a login shell with the target user’s login environment. Without the dash the environment differs.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>su - trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[login shell after authorization]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -un
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>trainee
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check who you are before every privileged operation. Type exit to return to the original shell.</p>
<h3 id="theory-summary">Summary</h3><p>su starts a shell or command under another user identity.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does the dash in su - request?</strong> A login shell for the target account.</li>
<li><strong>What should you expect from <code>su - trainee</code>?</strong> [login shell after authorization]</li>
<li><strong>What should you check before or after trying this?</strong> Check who you are before every privileged operation. Type exit to return to the original shell.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/su.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p8/s2">Related syllabus page</a></li>
<li><a href="#/users/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["su starts a shell or command under another user identity.","su - starts a login shell with the target user’s login environment. Without the dash the environment differs.","Check who you are before every privileged operation. Type exit to return to the original shell."],takeaway:"A login shell for the target account."}},"m01/core-users/s5":{markdown:`## Core concept

sudo runs an authorized command as a target user. sudoers is one policy source.

## How it works

sudo -l lists permitted operations and visudo checks sudoers syntax before saving.

## Syntax and worked examples

\`\`\`bash
sudo -l
\`\`\`

Example output

\`\`\`text
[policy listing for your account]
\`\`\`

\`\`\`bash
sudo -u root id -u
\`\`\`

Example output

\`\`\`text
0
\`\`\`

## Troubleshoot and verify

Keep an administrator session available before editing policy. Ubuntu and Debian commonly use sudo, and RHEL commonly uses wheel for admin groups. Verify the real policy.

## Summary

sudo runs an authorized command as a target user. sudoers is one policy source.

## Review with answers

1. **Which tool checks sudoers syntax before saving?** Use visudo.
2. **What should you expect from \`sudo -l\`?** [policy listing for your account]
3. **What should you check before or after trying this?** Keep an administrator session available before editing policy. Ubuntu and Debian commonly use sudo, and RHEL commonly uses wheel for admin groups. Verify the real policy.

## References

- [Official documentation](https://www.sudo.ws/docs/man/sudoers.man/)
- [Related syllabus page](#/practice/theory/m01/interactive-users/s2)
- [Open the animated lesson and practice](#/users/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>sudo runs an authorized command as a target user. sudoers is one policy source.</p>
<h3 id="theory-how-it-works">How it works</h3><p>sudo -l lists permitted operations and visudo checks sudoers syntax before saving.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo -l
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[policy listing for your account]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo -u root id -u
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Keep an administrator session available before editing policy. Ubuntu and Debian commonly use sudo, and RHEL commonly uses wheel for admin groups. Verify the real policy.</p>
<h3 id="theory-summary">Summary</h3><p>sudo runs an authorized command as a target user. sudoers is one policy source.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which tool checks sudoers syntax before saving?</strong> Use visudo.</li>
<li><strong>What should you expect from <code>sudo -l</code>?</strong> [policy listing for your account]</li>
<li><strong>What should you check before or after trying this?</strong> Keep an administrator session available before editing policy. Ubuntu and Debian commonly use sudo, and RHEL commonly uses wheel for admin groups. Verify the real policy.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.sudo.ws/docs/man/sudoers.man/" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-users/s2">Related syllabus page</a></li>
<li><a href="#/users/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["sudo runs an authorized command as a target user. sudoers is one policy source.","sudo -l lists permitted operations and visudo checks sudoers syntax before saving.","Keep an administrator session available before editing policy. Ubuntu and Debian commonly use sudo, and RHEL commonly uses wheel for admin groups. Verify the real policy."],takeaway:"Use visudo."}},"m01/core-users/s6":{markdown:`## Core concept

usermod changes properties of an existing local account.

## How it works

-s changes the login shell. -d changes the home path, and -m with -d moves the home contents.

## Syntax and worked examples

\`\`\`bash
sudo usermod -s /bin/bash trainee
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent passwd trainee
\`\`\`

Example output

\`\`\`text
trainee:x:1001:1001::/home/trainee:/bin/bash
\`\`\`

## Troubleshoot and verify

Changing a UID or home can disrupt running jobs or ownership. Back up and check the account and its files first.

## Summary

usermod changes properties of an existing local account.

## Review with answers

1. **How do you move existing home contents to a new home path?** Use usermod -d with -m, after checking the account and preserving the files.
2. **What should you expect from \`sudo usermod -s /bin/bash trainee\`?** [silent]
3. **What should you check before or after trying this?** Changing a UID or home can disrupt running jobs or ownership. Back up and check the account and its files first.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/usermod.8.html)
- [Related syllabus page](#/practice/theory/m01/p3/s1)
- [Open the animated lesson and practice](#/users/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>usermod changes properties of an existing local account.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-s changes the login shell. -d changes the home path, and -m with -d moves the home contents.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -s /bin/bash trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>trainee:x:1001:1001::/home/trainee:/bin/bash
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Changing a UID or home can disrupt running jobs or ownership. Back up and check the account and its files first.</p>
<h3 id="theory-summary">Summary</h3><p>usermod changes properties of an existing local account.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you move existing home contents to a new home path?</strong> Use usermod -d with -m, after checking the account and preserving the files.</li>
<li><strong>What should you expect from <code>sudo usermod -s /bin/bash trainee</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Changing a UID or home can disrupt running jobs or ownership. Back up and check the account and its files first.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/usermod.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p3/s1">Related syllabus page</a></li>
<li><a href="#/users/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["usermod changes properties of an existing local account.","-s changes the login shell. -d changes the home path, and -m with -d moves the home contents.","Changing a UID or home can disrupt running jobs or ownership. Back up and check the account and its files first."],takeaway:"Use usermod -d with -m, after checking the account and preserving the files."}},"m01/core-users/s7":{markdown:`## Core concept

Locking a password blocks authentication based on the stored password hash.

## How it works

passwd -l locks the password. passwd -S reports its status. Existing sessions or key-based access can remain.

## Syntax and worked examples

\`\`\`bash
sudo passwd -l trainee
\`\`\`

Example output

\`\`\`text
[status message may vary]
\`\`\`

\`\`\`bash
sudo passwd -S trainee
\`\`\`

Example output

\`\`\`text
trainee L 11/28/2026 0 99999 7 -1
\`\`\`

## Troubleshoot and verify

Use an authorized lab account. For offboarding, review active sessions and alternate authentication methods separately.

## Summary

Locking a password blocks authentication based on the stored password hash.

## Review with answers

1. **Does locking a password revoke access through SSH keys?** No. Check key-based login and existing sessions separately.
2. **What should you expect from \`sudo passwd -l trainee\`?** [status message may vary]
3. **What should you check before or after trying this?** Use an authorized lab account. For offboarding, review active sessions and alternate authentication methods separately.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/passwd.1.html)
- [Related syllabus page](#/practice/theory/m01/p3/s2)
- [Open the animated lesson and practice](#/users/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Locking a password blocks authentication based on the stored password hash.</p>
<h3 id="theory-how-it-works">How it works</h3><p>passwd -l locks the password. passwd -S reports its status. Existing sessions or key-based access can remain.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -l trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[status message may vary]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo passwd -S trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>trainee L 11/28/2026 0 99999 7 -1
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use an authorized lab account. For offboarding, review active sessions and alternate authentication methods separately.</p>
<h3 id="theory-summary">Summary</h3><p>Locking a password blocks authentication based on the stored password hash.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does locking a password revoke access through SSH keys?</strong> No. Check key-based login and existing sessions separately.</li>
<li><strong>What should you expect from <code>sudo passwd -l trainee</code>?</strong> [status message may vary]</li>
<li><strong>What should you check before or after trying this?</strong> Use an authorized lab account. For offboarding, review active sessions and alternate authentication methods separately.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/passwd.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p3/s2">Related syllabus page</a></li>
<li><a href="#/users/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Locking a password blocks authentication based on the stored password hash.","passwd -l locks the password. passwd -S reports its status. Existing sessions or key-based access can remain.","Use an authorized lab account. For offboarding, review active sessions and alternate authentication methods separately."],takeaway:"No. Check key-based login and existing sessions separately."}},"m01/core-users/s8":{markdown:`## Core concept

chage controls password aging for a local account.

## How it works

-l lists aging settings. -M sets the maximum age in days. Account expiry is a separate setting.

## Syntax and worked examples

\`\`\`bash
sudo chage -M 90 trainee
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
sudo chage -l trainee
\`\`\`

Example output

\`\`\`text
Maximum number of days between password change : 90
\`\`\`

## Troubleshoot and verify

Aging settings can block login. Check -l after changing policy and retain a recovery account.

## Summary

chage controls password aging for a local account.

## Review with answers

1. **Which chage option shows current aging settings?** Use chage -l.
2. **What should you expect from \`sudo chage -M 90 trainee\`?** [silent]
3. **What should you check before or after trying this?** Aging settings can block login. Check -l after changing policy and retain a recovery account.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/chage.1.html)
- [Related syllabus page](#/practice/theory/m01/interactive-users/s3)
- [Open the animated lesson and practice](#/users/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>chage controls password aging for a local account.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-l lists aging settings. -M sets the maximum age in days. Account expiry is a separate setting.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chage -M 90 trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chage -l trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Maximum number of days between password change : 90
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Aging settings can block login. Check -l after changing policy and retain a recovery account.</p>
<h3 id="theory-summary">Summary</h3><p>chage controls password aging for a local account.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which chage option shows current aging settings?</strong> Use chage -l.</li>
<li><strong>What should you expect from <code>sudo chage -M 90 trainee</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Aging settings can block login. Check -l after changing policy and retain a recovery account.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/chage.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-users/s3">Related syllabus page</a></li>
<li><a href="#/users/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["chage controls password aging for a local account.","-l lists aging settings. -M sets the maximum age in days. Account expiry is a separate setting.","Aging settings can block login. Check -l after changing policy and retain a recovery account."],takeaway:"Use chage -l."}},"m01/core-users/s9":{markdown:`## Core concept

userdel removes a local account.

## How it works

With -r it also requests removal of the home directory and mail spool. Files elsewhere may remain under the numeric UID.

## Syntax and worked examples

\`\`\`bash
sudo userdel trainee
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent passwd trainee
\`\`\`

Example output

\`\`\`text
[no matching entry]
\`\`\`

## Troubleshoot and verify

Back up files and check running jobs before removal. Confirm the account is gone and review ownership on relevant filesystems.

## Summary

userdel removes a local account.

## Review with answers

1. **Does userdel remove all files owned by that UID?** No. Audit relevant filesystems before and after the change.
2. **What should you expect from \`sudo userdel trainee\`?** [silent]
3. **What should you check before or after trying this?** Back up files and check running jobs before removal. Confirm the account is gone and review ownership on relevant filesystems.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/userdel.8.html)
- [Related syllabus page](#/practice/theory/m01/p3/s3)
- [Open the animated lesson and practice](#/users/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>userdel removes a local account.</p>
<h3 id="theory-how-it-works">How it works</h3><p>With -r it also requests removal of the home directory and mail spool. Files elsewhere may remain under the numeric UID.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo userdel trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[no matching entry]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Back up files and check running jobs before removal. Confirm the account is gone and review ownership on relevant filesystems.</p>
<h3 id="theory-summary">Summary</h3><p>userdel removes a local account.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does userdel remove all files owned by that UID?</strong> No. Audit relevant filesystems before and after the change.</li>
<li><strong>What should you expect from <code>sudo userdel trainee</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Back up files and check running jobs before removal. Confirm the account is gone and review ownership on relevant filesystems.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/userdel.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p3/s3">Related syllabus page</a></li>
<li><a href="#/users/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["userdel removes a local account.","With -r it also requests removal of the home directory and mail spool. Files elsewhere may remain under the numeric UID.","Back up files and check running jobs before removal. Confirm the account is gone and review ownership on relevant filesystems."],takeaway:"No. Audit relevant filesystems before and after the change."}},"m01/core-users/s10":{markdown:`## Core concept

A service account gives an application its own limited identity.

## How it works

useradd -r chooses a system-account UID range. A nologin shell prevents normal shell login.

## Syntax and worked examples

\`\`\`bash
command -v nologin
\`\`\`

Example output

\`\`\`text
/usr/sbin/nologin
\`\`\`

\`\`\`bash
getent passwd appuser
\`\`\`

Example output

\`\`\`text
appuser:x:995:995::/nonexistent:/usr/sbin/nologin
\`\`\`

## Troubleshoot and verify

Check the nologin path on your distribution. Set service permissions explicitly and check that it runs under the intended UID.

## Summary

A service account gives an application its own limited identity.

## Review with answers

1. **Why assign a service its own account?** It limits the resources and privileges the service can use.
2. **What should you expect from \`command -v nologin\`?** /usr/sbin/nologin
3. **What should you check before or after trying this?** Check the nologin path on your distribution. Set service permissions explicitly and check that it runs under the intended UID.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/nologin.8.html)
- [Related syllabus page](#/practice/theory/m01/interactive-users/s4)
- [Open the animated lesson and practice](#/users/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A service account gives an application its own limited identity.</p>
<h3 id="theory-how-it-works">How it works</h3><p>useradd -r chooses a system-account UID range. A nologin shell prevents normal shell login.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v nologin
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/usr/sbin/nologin
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd appuser
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>appuser:x:995:995::/nonexistent:/usr/sbin/nologin
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check the nologin path on your distribution. Set service permissions explicitly and check that it runs under the intended UID.</p>
<h3 id="theory-summary">Summary</h3><p>A service account gives an application its own limited identity.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why assign a service its own account?</strong> It limits the resources and privileges the service can use.</li>
<li><strong>What should you expect from <code>command -v nologin</code>?</strong> /usr/sbin/nologin</li>
<li><strong>What should you check before or after trying this?</strong> Check the nologin path on your distribution. Set service permissions explicitly and check that it runs under the intended UID.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/nologin.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-users/s4">Related syllabus page</a></li>
<li><a href="#/users/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A service account gives an application its own limited identity.","useradd -r chooses a system-account UID range. A nologin shell prevents normal shell login.","Check the nologin path on your distribution. Set service permissions explicitly and check that it runs under the intended UID."],takeaway:"It limits the resources and privileges the service can use."}},"m01/core-users/s11":{markdown:`## Core concept

Account management starts by identifying a user and finishes by checking the resulting access.

## How it works

Use getent for records, id for identity and passwd -S for a local password’s status.

## Syntax and worked examples

\`\`\`bash
getent passwd trainee
\`\`\`

Example output

\`\`\`text
trainee:x:1001:1001::/home/trainee:/bin/bash
\`\`\`

\`\`\`bash
id -u trainee
\`\`\`

Example output

\`\`\`text
1001
\`\`\`

## Troubleshoot and verify

Verify both account records and actual session credentials before relying on changed access.

## Summary

Account management starts by identifying a user and finishes by checking the resulting access.

## Review with answers

1. **Where do you check an account’s current identity and groups?** Use id for identity and group information.
2. **What should you expect from \`getent passwd trainee\`?** trainee:x:1001:1001::/home/trainee:/bin/bash
3. **What should you check before or after trying this?** Verify both account records and actual session credentials before relying on changed access.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/id.1.html)
- [Related syllabus page](#/practice/theory/m01/p15/s1)
- [Open the animated lesson and practice](#/users/11)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Account management starts by identifying a user and finishes by checking the resulting access.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use getent for records, id for identity and passwd -S for a local password’s status.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent passwd trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>trainee:x:1001:1001::/home/trainee:/bin/bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -u trainee
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1001
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Verify both account records and actual session credentials before relying on changed access.</p>
<h3 id="theory-summary">Summary</h3><p>Account management starts by identifying a user and finishes by checking the resulting access.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Where do you check an account’s current identity and groups?</strong> Use id for identity and group information.</li>
<li><strong>What should you expect from <code>getent passwd trainee</code>?</strong> trainee:x:1001:1001::/home/trainee:/bin/bash</li>
<li><strong>What should you check before or after trying this?</strong> Verify both account records and actual session credentials before relying on changed access.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/id.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p15/s1">Related syllabus page</a></li>
<li><a href="#/users/11">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Account management starts by identifying a user and finishes by checking the resulting access.","Use getent for records, id for identity and passwd -S for a local password’s status.","Verify both account records and actual session credentials before relying on changed access."],takeaway:"Use id for identity and group information."}},"m01/core-groups/s1":{markdown:`## Core concept

A group lets several accounts share access to a resource.

## How it works

A user has a primary GID and may also have supplementary groups. A process carries its group credentials.

## Syntax and worked examples

\`\`\`bash
id -gn
\`\`\`

Example output

\`\`\`text
alex
\`\`\`

\`\`\`bash
id -Gn
\`\`\`

Example output

\`\`\`text
alex devteam
\`\`\`

## Troubleshoot and verify

When group access fails, run id inside the affected session to check its current credentials.

## Summary

A group lets several accounts share access to a resource.

## Review with answers

1. **What are supplementary groups?** They are additional groups that can grant access beyond the primary group.
2. **What should you expect from \`id -gn\`?** alex
3. **What should you check before or after trying this?** When group access fails, run id inside the affected session to check its current credentials.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/id.1.html)
- [Related syllabus page](#/practice/theory/m01/p1/s2)
- [Open the animated lesson and practice](#/groups/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A group lets several accounts share access to a resource.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A user has a primary GID and may also have supplementary groups. A process carries its group credentials.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -gn
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -Gn
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>When group access fails, run id inside the affected session to check its current credentials.</p>
<h3 id="theory-summary">Summary</h3><p>A group lets several accounts share access to a resource.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What are supplementary groups?</strong> They are additional groups that can grant access beyond the primary group.</li>
<li><strong>What should you expect from <code>id -gn</code>?</strong> alex</li>
<li><strong>What should you check before or after trying this?</strong> When group access fails, run id inside the affected session to check its current credentials.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/id.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p1/s2">Related syllabus page</a></li>
<li><a href="#/groups/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A group lets several accounts share access to a resource.","A user has a primary GID and may also have supplementary groups. A process carries its group credentials.","When group access fails, run id inside the affected session to check its current credentials."],takeaway:"They are additional groups that can grant access beyond the primary group."}},"m01/core-groups/s2":{markdown:`## Core concept

Linux can resolve groups from local files or configured network sources.

## How it works

The fourth field in /etc/group lists supplementary members. Primary membership comes from the account record.

## Syntax and worked examples

\`\`\`bash
getent group devteam
\`\`\`

Example output

\`\`\`text
devteam:x:2000:alex
\`\`\`

\`\`\`bash
id -Gn alex
\`\`\`

Example output

\`\`\`text
alex devteam
\`\`\`

## Troubleshoot and verify

Use getent and id together. A primary member may be absent from the group record’s member list.

## Summary

Linux can resolve groups from local files or configured network sources.

## Review with answers

1. **Why can a primary member be missing from the group member list?** Its primary GID is recorded in the user’s account record.
2. **What should you expect from \`getent group devteam\`?** devteam:x:2000:alex
3. **What should you check before or after trying this?** Use getent and id together. A primary member may be absent from the group record’s member list.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/group.5.html)
- [Related syllabus page](#/practice/theory/m01/interactive-groups/s1)
- [Open the animated lesson and practice](#/groups/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Linux can resolve groups from local files or configured network sources.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The fourth field in /etc/group lists supplementary members. Primary membership comes from the account record.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>devteam:x:2000:alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -Gn alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use getent and id together. A primary member may be absent from the group record’s member list.</p>
<h3 id="theory-summary">Summary</h3><p>Linux can resolve groups from local files or configured network sources.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why can a primary member be missing from the group member list?</strong> Its primary GID is recorded in the user’s account record.</li>
<li><strong>What should you expect from <code>getent group devteam</code>?</strong> devteam:x:2000:alex</li>
<li><strong>What should you check before or after trying this?</strong> Use getent and id together. A primary member may be absent from the group record’s member list.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man5/group.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-groups/s1">Related syllabus page</a></li>
<li><a href="#/groups/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Linux can resolve groups from local files or configured network sources.","The fourth field in /etc/group lists supplementary members. Primary membership comes from the account record.","Use getent and id together. A primary member may be absent from the group record’s member list."],takeaway:"Its primary GID is recorded in the user’s account record."}},"m01/core-groups/s3":{markdown:`## Core concept

groupadd creates a local group record.

## How it works

-g selects a numeric GID. Let the system assign one unless you have an established allocation plan.

## Syntax and worked examples

\`\`\`bash
sudo groupadd devteam
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent group devteam
\`\`\`

Example output

\`\`\`text
devteam:x:2000:
\`\`\`

## Troubleshoot and verify

Check for existing names and IDs with getent before creating a group.

## Summary

groupadd creates a local group record.

## Review with answers

1. **Which option chooses a particular group ID?** Use groupadd -g with the chosen numeric GID.
2. **What should you expect from \`sudo groupadd devteam\`?** [silent]
3. **What should you check before or after trying this?** Check for existing names and IDs with getent before creating a group.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/groupadd.8.html)
- [Related syllabus page](#/practice/theory/m01/p4/s1)
- [Open the animated lesson and practice](#/groups/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>groupadd creates a local group record.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-g selects a numeric GID. Let the system assign one unless you have an established allocation plan.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupadd devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>devteam:x:2000:
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check for existing names and IDs with getent before creating a group.</p>
<h3 id="theory-summary">Summary</h3><p>groupadd creates a local group record.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which option chooses a particular group ID?</strong> Use groupadd -g with the chosen numeric GID.</li>
<li><strong>What should you expect from <code>sudo groupadd devteam</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Check for existing names and IDs with getent before creating a group.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/groupadd.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p4/s1">Related syllabus page</a></li>
<li><a href="#/groups/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["groupadd creates a local group record.","-g selects a numeric GID. Let the system assign one unless you have an established allocation plan.","Check for existing names and IDs with getent before creating a group."],takeaway:"Use groupadd -g with the chosen numeric GID."}},"m01/core-groups/s4":{markdown:`## Core concept

usermod -aG appends supplementary group membership.

## How it works

-G sets the supplementary group list. Combining it with -a keeps existing groups while adding the named group.

## Syntax and worked examples

\`\`\`bash
sudo usermod -aG devteam alex
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
id -Gn alex
\`\`\`

Example output

\`\`\`text
alex devteam
\`\`\`

## Troubleshoot and verify

Leaving out -a may remove access granted by other groups. Start a new login and run id to verify active credentials.

## Summary

usermod -aG appends supplementary group membership.

## Review with answers

1. **What can happen if you omit -a from usermod -aG?** The new list replaces existing supplementary group memberships.
2. **What should you expect from \`sudo usermod -aG devteam alex\`?** [silent]
3. **What should you check before or after trying this?** Leaving out -a may remove access granted by other groups. Start a new login and run id to verify active credentials.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/usermod.8.html)
- [Related syllabus page](#/practice/theory/m01/p4/s2)
- [Open the animated lesson and practice](#/groups/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>usermod -aG appends supplementary group membership.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-G sets the supplementary group list. Combining it with -a keeps existing groups while adding the named group.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo usermod -aG devteam alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -Gn alex
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Leaving out -a may remove access granted by other groups. Start a new login and run id to verify active credentials.</p>
<h3 id="theory-summary">Summary</h3><p>usermod -aG appends supplementary group membership.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What can happen if you omit -a from usermod -aG?</strong> The new list replaces existing supplementary group memberships.</li>
<li><strong>What should you expect from <code>sudo usermod -aG devteam alex</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Leaving out -a may remove access granted by other groups. Start a new login and run id to verify active credentials.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/usermod.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p4/s2">Related syllabus page</a></li>
<li><a href="#/groups/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["usermod -aG appends supplementary group membership.","-G sets the supplementary group list. Combining it with -a keeps existing groups while adding the named group.","Leaving out -a may remove access granted by other groups. Start a new login and run id to verify active credentials."],takeaway:"The new list replaces existing supplementary group memberships."}},"m01/core-groups/s5":{markdown:`## Core concept

gpasswd updates group membership. newgrp opens a shell with a different current group.

## How it works

gpasswd -a adds a user and -d removes one. newgrp takes a group name and may require authorization.

## Syntax and worked examples

\`\`\`bash
sudo gpasswd -a alex devteam
\`\`\`

Example output

\`\`\`text
Adding user alex to group devteam
\`\`\`

\`\`\`bash
newgrp devteam
\`\`\`

Example output

\`\`\`text
[opens a shell if authorized]
\`\`\`

## Troubleshoot and verify

Check id -gn in the new shell and type exit to return. Avoid shared group passwords.

## Summary

gpasswd updates group membership. newgrp opens a shell with a different current group.

## Review with answers

1. **What does newgrp start?** It opens a shell with a different current group.
2. **What should you expect from \`sudo gpasswd -a alex devteam\`?** Adding user alex to group devteam
3. **What should you check before or after trying this?** Check id -gn in the new shell and type exit to return. Avoid shared group passwords.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/gpasswd.1.html)
- [Related syllabus page](#/practice/theory/m01/interactive-groups/s2)
- [Open the animated lesson and practice](#/groups/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>gpasswd updates group membership. newgrp opens a shell with a different current group.</p>
<h3 id="theory-how-it-works">How it works</h3><p>gpasswd -a adds a user and -d removes one. newgrp takes a group name and may require authorization.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo gpasswd -a alex devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Adding user alex to group devteam
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>newgrp devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[opens a shell if authorized]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check id -gn in the new shell and type exit to return. Avoid shared group passwords.</p>
<h3 id="theory-summary">Summary</h3><p>gpasswd updates group membership. newgrp opens a shell with a different current group.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does newgrp start?</strong> It opens a shell with a different current group.</li>
<li><strong>What should you expect from <code>sudo gpasswd -a alex devteam</code>?</strong> Adding user alex to group devteam</li>
<li><strong>What should you check before or after trying this?</strong> Check id -gn in the new shell and type exit to return. Avoid shared group passwords.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/gpasswd.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/interactive-groups/s2">Related syllabus page</a></li>
<li><a href="#/groups/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["gpasswd updates group membership. newgrp opens a shell with a different current group.","gpasswd -a adds a user and -d removes one. newgrp takes a group name and may require authorization.","Check id -gn in the new shell and type exit to return. Avoid shared group passwords."],takeaway:"It opens a shell with a different current group."}},"m01/core-groups/s6":{markdown:`## Core concept

groupmod changes an existing group's name or ID.

## How it works

-n specifies a new name. -g changes the numeric GID and may require a file ownership migration.

## Syntax and worked examples

\`\`\`bash
sudo groupmod -n platform devteam
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent group platform
\`\`\`

Example output

\`\`\`text
platform:x:2000:alex
\`\`\`

## Troubleshoot and verify

Keep the GID when doing a simple rename. Check tools and configuration that still refer to the old group name.

## Summary

groupmod changes an existing group's name or ID.

## Review with answers

1. **Does a group rename need a new GID?** No. groupmod -n changes the name and leaves the ID in place.
2. **What should you expect from \`sudo groupmod -n platform devteam\`?** [silent]
3. **What should you check before or after trying this?** Keep the GID when doing a simple rename. Check tools and configuration that still refer to the old group name.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/groupmod.8.html)
- [Related syllabus page](#/practice/theory/m01/p4/s5)
- [Open the animated lesson and practice](#/groups/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>groupmod changes an existing group&#39;s name or ID.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-n specifies a new name. -g changes the numeric GID and may require a file ownership migration.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupmod -n platform devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group platform
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>platform:x:2000:alex
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Keep the GID when doing a simple rename. Check tools and configuration that still refer to the old group name.</p>
<h3 id="theory-summary">Summary</h3><p>groupmod changes an existing group&#39;s name or ID.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does a group rename need a new GID?</strong> No. groupmod -n changes the name and leaves the ID in place.</li>
<li><strong>What should you expect from <code>sudo groupmod -n platform devteam</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Keep the GID when doing a simple rename. Check tools and configuration that still refer to the old group name.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/groupmod.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p4/s5">Related syllabus page</a></li>
<li><a href="#/groups/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["groupmod changes an existing group's name or ID.","-n specifies a new name. -g changes the numeric GID and may require a file ownership migration.","Keep the GID when doing a simple rename. Check tools and configuration that still refer to the old group name."],takeaway:"No. groupmod -n changes the name and leaves the ID in place."}},"m01/core-groups/s7":{markdown:`## Core concept

A shared directory lets a team collaborate through group permissions.

## How it works

On a setgid directory, new entries inherit the directory’s group. The creation mode still controls whether a file is group-writable.

## Syntax and worked examples

\`\`\`bash
sudo chmod 2770 /srv/team
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
stat -c '%a %G' /srv/team
\`\`\`

Example output

\`\`\`text
2770 devteam
\`\`\`

## Troubleshoot and verify

Set and verify the correct directory group first. Check the umask or default ACL when team members cannot edit new files.

## Summary

A shared directory lets a team collaborate through group permissions.

## Review with answers

1. **Does setgid make every new file group-writable?** No. The requested creation mode, umask or default ACL still matters.
2. **What should you expect from \`sudo chmod 2770 /srv/team\`?** [silent]
3. **What should you check before or after trying this?** Set and verify the correct directory group first. Check the umask or default ACL when team members cannot edit new files.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/inode.7.html)
- [Related syllabus page](#/practice/theory/m01/p4/s6)
- [Open the animated lesson and practice](#/groups/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A shared directory lets a team collaborate through group permissions.</p>
<h3 id="theory-how-it-works">How it works</h3><p>On a setgid directory, new entries inherit the directory’s group. The creation mode still controls whether a file is group-writable.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chmod 2770 /srv/team
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c &#39;%a %G&#39; /srv/team
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>2770 devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Set and verify the correct directory group first. Check the umask or default ACL when team members cannot edit new files.</p>
<h3 id="theory-summary">Summary</h3><p>A shared directory lets a team collaborate through group permissions.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does setgid make every new file group-writable?</strong> No. The requested creation mode, umask or default ACL still matters.</li>
<li><strong>What should you expect from <code>sudo chmod 2770 /srv/team</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Set and verify the correct directory group first. Check the umask or default ACL when team members cannot edit new files.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/inode.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p4/s6">Related syllabus page</a></li>
<li><a href="#/groups/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A shared directory lets a team collaborate through group permissions.","On a setgid directory, new entries inherit the directory’s group. The creation mode still controls whether a file is group-writable.","Set and verify the correct directory group first. Check the umask or default ACL when team members cannot edit new files."],takeaway:"No. The requested creation mode, umask or default ACL still matters."}},"m01/core-groups/s8":{markdown:`## Core concept

groupdel removes a group record.

## How it works

Linux normally refuses to delete a group that is still the primary group of a user. Files can retain the old numeric GID.

## Syntax and worked examples

\`\`\`bash
sudo groupdel devteam
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getent group devteam
\`\`\`

Example output

\`\`\`text
[no matching entry]
\`\`\`

## Troubleshoot and verify

Audit files and account assignments before removing a group. Avoid reusing its GID until permissions are reviewed.

## Summary

groupdel removes a group record.

## Review with answers

1. **Why check files before deleting a group?** Entries may retain the old GID and could grant access if that ID is reused.
2. **What should you expect from \`sudo groupdel devteam\`?** [silent]
3. **What should you check before or after trying this?** Audit files and account assignments before removing a group. Avoid reusing its GID until permissions are reviewed.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/groupdel.8.html)
- [Related syllabus page](#/practice/theory/m01/p4/s5)
- [Open the animated lesson and practice](#/groups/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>groupdel removes a group record.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Linux normally refuses to delete a group that is still the primary group of a user. Files can retain the old numeric GID.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo groupdel devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[no matching entry]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Audit files and account assignments before removing a group. Avoid reusing its GID until permissions are reviewed.</p>
<h3 id="theory-summary">Summary</h3><p>groupdel removes a group record.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why check files before deleting a group?</strong> Entries may retain the old GID and could grant access if that ID is reused.</li>
<li><strong>What should you expect from <code>sudo groupdel devteam</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Audit files and account assignments before removing a group. Avoid reusing its GID until permissions are reviewed.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/groupdel.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p4/s5">Related syllabus page</a></li>
<li><a href="#/groups/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["groupdel removes a group record.","Linux normally refuses to delete a group that is still the primary group of a user. Files can retain the old numeric GID.","Audit files and account assignments before removing a group. Avoid reusing its GID until permissions are reviewed."],takeaway:"Entries may retain the old GID and could grant access if that ID is reused."}},"m01/core-groups/s9":{markdown:`## Core concept

Use group membership to grant access to a defined set of users.

## How it works

Check the group database, session credentials and the resource’s group permissions in that order.

## Syntax and worked examples

\`\`\`bash
getent group devteam
\`\`\`

Example output

\`\`\`text
devteam:x:2000:alex
\`\`\`

\`\`\`bash
ls -ld /srv/team
\`\`\`

Example output

\`\`\`text
drwxrws--- 2 root devteam 4096 Nov 28 10:00 /srv/team
\`\`\`

## Troubleshoot and verify

If the database is correct but access fails, use id within the current session, then check the resource permissions.

## Summary

Use group membership to grant access to a defined set of users.

## Review with answers

1. **Why can an open login miss recently added membership?** Running processes carry credentials established for that session.
2. **What should you expect from \`getent group devteam\`?** devteam:x:2000:alex
3. **What should you check before or after trying this?** If the database is correct but access fails, use id within the current session, then check the resource permissions.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ls.1.html)
- [Related syllabus page](#/practice/theory/m01/p1/s5)
- [Open the animated lesson and practice](#/groups/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Use group membership to grant access to a defined set of users.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Check the group database, session credentials and the resource’s group permissions in that order.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent group devteam
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>devteam:x:2000:alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /srv/team
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>drwxrws--- 2 root devteam 4096 Nov 28 10:00 /srv/team
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>If the database is correct but access fails, use id within the current session, then check the resource permissions.</p>
<h3 id="theory-summary">Summary</h3><p>Use group membership to grant access to a defined set of users.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why can an open login miss recently added membership?</strong> Running processes carry credentials established for that session.</li>
<li><strong>What should you expect from <code>getent group devteam</code>?</strong> devteam:x:2000:alex</li>
<li><strong>What should you check before or after trying this?</strong> If the database is correct but access fails, use id within the current session, then check the resource permissions.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ls.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m01/p1/s5">Related syllabus page</a></li>
<li><a href="#/groups/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Use group membership to grant access to a defined set of users.","Check the group database, session credentials and the resource’s group permissions in that order.","If the database is correct but access fails, use id within the current session, then check the resource permissions."],takeaway:"Running processes carry credentials established for that session."}}},n={"m03/interactive-permissions/s1":{markdown:`# How Linux checks access

For a regular file, read, write and execute refer to its contents. For a directory, read lists names, write changes entries and execute allows traversal to a known name.

The path must be traversable down to the file. Use namei -l to inspect path components separately. Changing a readable file cannot fix a directory that blocks traversal.

$ sudo namei -l /srv/docs/readme
f: /srv/docs/readme
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwx------ root dev docs
-rw-r----- root dev readme

$ sudo chmod 710 /srv/docs

$ sudo chmod 710 /srv/docs
$ sudo -u mei cat /srv/docs/readme
Release note`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>For a regular file, read, write and execute refer to its contents. For a directory, read lists names, write changes entries and execute allows traversal to a known name.</p><p>The path must be traversable down to the file. Use <code>namei -l</code> to inspect path components separately. Changing a readable file cannot fix a directory that blocks traversal.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo namei -l /srv/docs/readme
f: /srv/docs/readme
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwx------ root dev docs
-rw-r----- root dev readme

$ sudo chmod 710 /srv/docs

$ sudo chmod 710 /srv/docs
$ sudo -u mei cat /srv/docs/readme
Release note</code></pre><p><a href="#/permissions/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p9/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s2":{markdown:`# umask

A process’s umask clears permission bits when files and directories are created. Ordinary files usually start from a requested mode of 666 and directories from 777.

With mask 027 a normally created file has mode 640 and a directory has mode 750. Changing the mask has no effect on existing files.

$ umask 027

$ umask 027; mkdir drafts

$ umask 077; touch new.profile`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A process’s <code>umask</code> clears permission bits when files and directories are created. Ordinary files usually start from a requested mode of 666 and directories from 777.</p><p>With mask 027 a normally created file has mode 640 and a directory has mode 750. Changing the mask has no effect on existing files.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ umask 027

$ umask 027; mkdir drafts

$ umask 077; touch new.profile</code></pre><p><a href="#/permissions/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p6/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s3":{markdown:`# Special bits: SUID, SGID, sticky

The leading octal mode digit selects special bits. Setuid on a supported executable changes effective UID. Setgid on a directory lets new entries inherit its owning group.

The sticky bit on a writable shared directory limits removal and rename to authorized owners. The long listing may show uppercase S or T if the corresponding execute bit is clear.

$ sudo chmod 2770 /srv/docs

$ mkdir scratch; chmod 1777 scratch

$ sudo chmod 0755 /usr/local/bin/demo-tool`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>The leading octal mode digit selects special bits. Setuid on a supported executable changes effective UID. Setgid on a directory lets new entries inherit its owning group.</p><p>The sticky bit on a writable shared directory limits removal and rename to authorized owners. The long listing may show uppercase <code>S</code> or <code>T</code> if the corresponding execute bit is clear.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo chmod 2770 /srv/docs

$ mkdir scratch; chmod 1777 scratch

$ sudo chmod 0755 /usr/local/bin/demo-tool</code></pre><p><a href="#/permissions/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p8/s1">Read the related syllabus reference</a></p>`},"m03/interactive-permissions/s4":{markdown:`# ACLs: setfacl & getfacl

POSIX ACLs let you grant access to a named user or group. setfacl -m u:mei:r-- FILE grants read access to Mei. Path traversal permissions still apply.

The ACL mask limits effective rights for named users and groups and for the owning group. Read the requested entry and mask with getfacl before widening permissions.

$ setfacl -m u:mei:r-- memo

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>POSIX ACLs let you grant access to a named user or group. <code>setfacl -m u:mei:r-- FILE</code> grants read access to Mei. Path traversal permissions still apply.</p><p>The ACL mask limits effective rights for named users and groups and for the owning group. Read the requested entry and mask with <code>getfacl</code> before widening permissions.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ setfacl -m u:mei:r-- memo

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---

$ getfacl memo
# file: memo
# owner: alex
# group: alex
user::rw-
group::---</code></pre><p><a href="#/permissions/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m03/p7/s1">Read the related syllabus reference</a></p>`},"m03/core-permissions/s1":{markdown:`## Core concept

File mode bits control ordinary permissions for owner, group and others.

## How it works

Read is 4, write is 2 and execute is 1. Add the values separately for each class.

## Syntax and worked examples

\`\`\`bash
stat -c %a script.sh
\`\`\`

Example output

\`\`\`text
750
\`\`\`

\`\`\`bash
ls -l script.sh
\`\`\`

Example output

\`\`\`text
-rwxr-x--- 1 alex devteam 55 Nov 28 10:00 script.sh
\`\`\`

## Troubleshoot and verify

Directory execute means traversal. Read alone lets you list names when the directory can otherwise be reached.

## Summary

File mode bits control ordinary permissions for owner, group and others.

## Review with answers

1. **What does execute mean on a directory?** It permits searching or traversing that directory when other checks allow.
2. **What should you expect from \`stat -c %a script.sh\`?** 750
3. **What should you check before or after trying this?** Directory execute means traversal. Read alone lets you list names when the directory can otherwise be reached.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/inode.7.html)
- [Related syllabus page](#/practice/theory/m03/p1/s2)
- [Open the animated lesson and practice](#/permissions/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>File mode bits control ordinary permissions for owner, group and others.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Read is 4, write is 2 and execute is 1. Add the values separately for each class.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c %a script.sh
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>750
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l script.sh
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>-rwxr-x--- 1 alex devteam 55 Nov 28 10:00 script.sh
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Directory execute means traversal. Read alone lets you list names when the directory can otherwise be reached.</p>
<h3 id="theory-summary">Summary</h3><p>File mode bits control ordinary permissions for owner, group and others.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does execute mean on a directory?</strong> It permits searching or traversing that directory when other checks allow.</li>
<li><strong>What should you expect from <code>stat -c %a script.sh</code>?</strong> 750</li>
<li><strong>What should you check before or after trying this?</strong> Directory execute means traversal. Read alone lets you list names when the directory can otherwise be reached.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/inode.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p1/s2">Related syllabus page</a></li>
<li><a href="#/permissions/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["File mode bits control ordinary permissions for owner, group and others.","Read is 4, write is 2 and execute is 1. Add the values separately for each class.","Directory execute means traversal. Read alone lets you list names when the directory can otherwise be reached."],takeaway:"It permits searching or traversing that directory when other checks allow."}},"m03/core-permissions/s2":{markdown:`## Core concept

Linux checks the requesting process's credentials against the resource.

## How it works

The owner, matching group or other class supplies the mode bits. ACLs and security policy can add more checks.

## Syntax and worked examples

\`\`\`bash
id -Gn
\`\`\`

Example output

\`\`\`text
alex devteam
\`\`\`

\`\`\`bash
namei -l /srv/team/notes.txt
\`\`\`

Example output

\`\`\`text
[shows permissions for each path component]
\`\`\`

## Troubleshoot and verify

Inspect each parent directory for search access before changing the file mode.

## Summary

Linux checks the requesting process's credentials against the resource.

## Review with answers

1. **How can a parent directory block an otherwise readable file?** A process needs permission to search the directories along the path.
2. **What should you expect from \`id -Gn\`?** alex devteam
3. **What should you check before or after trying this?** Inspect each parent directory for search access before changing the file mode.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
- [Related syllabus page](#/practice/theory/m03/interactive-permissions/s1)
- [Open the animated lesson and practice](#/permissions/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Linux checks the requesting process&#39;s credentials against the resource.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The owner, matching group or other class supplies the mode bits. ACLs and security policy can add more checks.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -Gn
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex devteam
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>namei -l /srv/team/notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[shows permissions for each path component]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Inspect each parent directory for search access before changing the file mode.</p>
<h3 id="theory-summary">Summary</h3><p>Linux checks the requesting process&#39;s credentials against the resource.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How can a parent directory block an otherwise readable file?</strong> A process needs permission to search the directories along the path.</li>
<li><strong>What should you expect from <code>id -Gn</code>?</strong> alex devteam</li>
<li><strong>What should you check before or after trying this?</strong> Inspect each parent directory for search access before changing the file mode.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/path_resolution.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/interactive-permissions/s1">Related syllabus page</a></li>
<li><a href="#/permissions/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Linux checks the requesting process's credentials against the resource.","The owner, matching group or other class supplies the mode bits. ACLs and security policy can add more checks.","Inspect each parent directory for search access before changing the file mode."],takeaway:"A process needs permission to search the directories along the path."}},"m03/core-permissions/s3":{markdown:`## Core concept

Permission denied means a requested operation failed an access check.

## How it works

A path component can block traversal even when the final file appears readable. ACLs can also restrict access.

## Syntax and worked examples

\`\`\`bash
ls -ld /srv/team
\`\`\`

Example output

\`\`\`text
drwxr-x--- 2 root devteam 4096 Nov 28 10:00 /srv/team
\`\`\`

\`\`\`bash
getfacl notes.txt
\`\`\`

Example output

\`\`\`text
[lists owner, group, other and any extended ACL entries]
\`\`\`

## Troubleshoot and verify

Check id, parent paths and ACLs. On RHEL, check SELinux denials where applicable. Ubuntu systems may apply AppArmor profiles. Avoid chmod 777 as a shortcut.

## Summary

Permission denied means a requested operation failed an access check.

## Review with answers

1. **What should you inspect before changing permissions?** Check the requesting identity, each path component and relevant ACLs.
2. **What should you expect from \`ls -ld /srv/team\`?** drwxr-x--- 2 root devteam 4096 Nov 28 10:00 /srv/team
3. **What should you check before or after trying this?** Check id, parent paths and ACLs. On RHEL, check SELinux denials where applicable. Ubuntu systems may apply AppArmor profiles. Avoid chmod 777 as a shortcut.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
- [Related syllabus page](#/practice/theory/m03/p11/s1)
- [Open the animated lesson and practice](#/permissions/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Permission denied means a requested operation failed an access check.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A path component can block traversal even when the final file appears readable. ACLs can also restrict access.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -ld /srv/team
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>drwxr-x--- 2 root devteam 4096 Nov 28 10:00 /srv/team
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[lists owner, group, other and any extended ACL entries]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check id, parent paths and ACLs. On RHEL, check SELinux denials where applicable. Ubuntu systems may apply AppArmor profiles. Avoid chmod 777 as a shortcut.</p>
<h3 id="theory-summary">Summary</h3><p>Permission denied means a requested operation failed an access check.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What should you inspect before changing permissions?</strong> Check the requesting identity, each path component and relevant ACLs.</li>
<li><strong>What should you expect from <code>ls -ld /srv/team</code>?</strong> drwxr-x--- 2 root devteam 4096 Nov 28 10:00 /srv/team</li>
<li><strong>What should you check before or after trying this?</strong> Check id, parent paths and ACLs. On RHEL, check SELinux denials where applicable. Ubuntu systems may apply AppArmor profiles. Avoid chmod 777 as a shortcut.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/path_resolution.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p11/s1">Related syllabus page</a></li>
<li><a href="#/permissions/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Permission denied means a requested operation failed an access check.","A path component can block traversal even when the final file appears readable. ACLs can also restrict access.","Check id, parent paths and ACLs. On RHEL, check SELinux denials where applicable. Ubuntu systems may apply AppArmor profiles. Avoid chmod 777 as a shortcut."],takeaway:"Check the requesting identity, each path component and relevant ACLs."}},"m03/core-permissions/s4":{markdown:`## Core concept

chmod changes the mode of a file or directory.

## How it works

A numeric mode sets classes together. In symbolic modes u means owner, g means group and o means others.

## Syntax and worked examples

\`\`\`bash
chmod u+x script.sh
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
chmod 640 notes.txt && stat -c %a notes.txt
\`\`\`

Example output

\`\`\`text
640
\`\`\`

## Troubleshoot and verify

Use ls -l or stat to check the result. Avoid recursive chmod on unfamiliar paths.

## Summary

chmod changes the mode of a file or directory.

## Review with answers

1. **What does chmod u+x change?** It adds the execute bit for the owner.
2. **What should you expect from \`chmod u+x script.sh\`?** [silent]
3. **What should you check before or after trying this?** Use ls -l or stat to check the result. Avoid recursive chmod on unfamiliar paths.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/chmod.1.html)
- [Related syllabus page](#/practice/theory/m03/p3/s1)
- [Open the animated lesson and practice](#/permissions/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>chmod changes the mode of a file or directory.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A numeric mode sets classes together. In symbolic modes u means owner, g means group and o means others.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod u+x script.sh
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod 640 notes.txt &amp;&amp; stat -c %a notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>640
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use ls -l or stat to check the result. Avoid recursive chmod on unfamiliar paths.</p>
<h3 id="theory-summary">Summary</h3><p>chmod changes the mode of a file or directory.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does chmod u+x change?</strong> It adds the execute bit for the owner.</li>
<li><strong>What should you expect from <code>chmod u+x script.sh</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Use ls -l or stat to check the result. Avoid recursive chmod on unfamiliar paths.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/chmod.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p3/s1">Related syllabus page</a></li>
<li><a href="#/permissions/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["chmod changes the mode of a file or directory.","A numeric mode sets classes together. In symbolic modes u means owner, g means group and o means others.","Use ls -l or stat to check the result. Avoid recursive chmod on unfamiliar paths."],takeaway:"It adds the execute bit for the owner."}},"m03/core-permissions/s5":{markdown:`## Core concept

An execute bit permits an executable file to be launched when other checks allow it.

## How it works

A script can name its interpreter with a shebang. Bash can also read a script as input without an execute bit if it has read access.

## Syntax and worked examples

\`\`\`bash
chmod u+x report.sh
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
./report.sh
\`\`\`

Example output

\`\`\`text
report ready
\`\`\`

## Troubleshoot and verify

If execution fails, check the interpreter path, shebang, mount options and file mode. Run only scripts you trust.

## Summary

An execute bit permits an executable file to be launched when other checks allow it.

## Review with answers

1. **Can Bash read a script without direct execute permission?** Yes, if Bash has read access when explicitly invoked with the path.
2. **What should you expect from \`chmod u+x report.sh\`?** [silent]
3. **What should you check before or after trying this?** If execution fails, check the interpreter path, shebang, mount options and file mode. Run only scripts you trust.

## References

- [Official documentation](https://man7.org/linux/man-pages/man2/execve.2.html)
- [Related syllabus page](#/practice/theory/m03/p3/s4)
- [Open the animated lesson and practice](#/permissions/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>An execute bit permits an executable file to be launched when other checks allow it.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A script can name its interpreter with a shebang. Bash can also read a script as input without an execute bit if it has read access.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod u+x report.sh
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>./report.sh
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>report ready
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>If execution fails, check the interpreter path, shebang, mount options and file mode. Run only scripts you trust.</p>
<h3 id="theory-summary">Summary</h3><p>An execute bit permits an executable file to be launched when other checks allow it.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Can Bash read a script without direct execute permission?</strong> Yes, if Bash has read access when explicitly invoked with the path.</li>
<li><strong>What should you expect from <code>chmod u+x report.sh</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> If execution fails, check the interpreter path, shebang, mount options and file mode. Run only scripts you trust.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man2/execve.2.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p3/s4">Related syllabus page</a></li>
<li><a href="#/permissions/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["An execute bit permits an executable file to be launched when other checks allow it.","A script can name its interpreter with a shebang. Bash can also read a script as input without an execute bit if it has read access.","If execution fails, check the interpreter path, shebang, mount options and file mode. Run only scripts you trust."],takeaway:"Yes, if Bash has read access when explicitly invoked with the path."}},"m03/core-permissions/s6":{markdown:`## Core concept

chown changes the user owner and optionally the group owner.

## How it works

The owner:group form changes both. A leading colon changes the group only. Changing the owner normally requires privilege.

## Syntax and worked examples

\`\`\`bash
sudo chown alex:devteam notes.txt
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
stat -c '%U %G' notes.txt
\`\`\`

Example output

\`\`\`text
alex devteam
\`\`\`

## Troubleshoot and verify

Changing ownership can break application access. Check the exact path and avoid -R unless you intend to change the tree.

## Summary

chown changes the user owner and optionally the group owner.

## Review with answers

1. **How do you change only the group using chown?** Use a name that begins with a colon, such as :devteam.
2. **What should you expect from \`sudo chown alex:devteam notes.txt\`?** [silent]
3. **What should you check before or after trying this?** Changing ownership can break application access. Check the exact path and avoid -R unless you intend to change the tree.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/chown.1.html)
- [Related syllabus page](#/practice/theory/m03/p4/s1)
- [Open the animated lesson and practice](#/permissions/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>chown changes the user owner and optionally the group owner.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The owner:group form changes both. A leading colon changes the group only. Changing the owner normally requires privilege.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown alex:devteam notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c &#39;%U %G&#39; notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Changing ownership can break application access. Check the exact path and avoid -R unless you intend to change the tree.</p>
<h3 id="theory-summary">Summary</h3><p>chown changes the user owner and optionally the group owner.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you change only the group using chown?</strong> Use a name that begins with a colon, such as :devteam.</li>
<li><strong>What should you expect from <code>sudo chown alex:devteam notes.txt</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Changing ownership can break application access. Check the exact path and avoid -R unless you intend to change the tree.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/chown.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p4/s1">Related syllabus page</a></li>
<li><a href="#/permissions/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["chown changes the user owner and optionally the group owner.","The owner:group form changes both. A leading colon changes the group only. Changing the owner normally requires privilege.","Changing ownership can break application access. Check the exact path and avoid -R unless you intend to change the tree."],takeaway:"Use a name that begins with a colon, such as :devteam."}},"m03/core-permissions/s7":{markdown:`## Core concept

A umask removes mode bits from the permissions an application requests for a new entry.

## How it works

With umask 027, a file requesting 0666 usually becomes 0640 and a directory requesting 0777 becomes 0750, absent a default ACL.

## Syntax and worked examples

\`\`\`bash
umask 027
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
touch mask-demo && stat -c %a mask-demo
\`\`\`

Example output

\`\`\`text
640
\`\`\`

## Troubleshoot and verify

Try a fresh filename because touch does not reset the mode of an existing file. Change umask only in the intended shell.

## Summary

A umask removes mode bits from the permissions an application requests for a new entry.

## Review with answers

1. **Does changing umask update existing files?** No. It applies during creation of new entries.
2. **What should you expect from \`umask 027\`?** [silent]
3. **What should you check before or after trying this?** Try a fresh filename because touch does not reset the mode of an existing file. Change umask only in the intended shell.

## References

- [Official documentation](https://man7.org/linux/man-pages/man2/umask.2.html)
- [Related syllabus page](#/practice/theory/m03/interactive-permissions/s2)
- [Open the animated lesson and practice](#/permissions/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A umask removes mode bits from the permissions an application requests for a new entry.</p>
<h3 id="theory-how-it-works">How it works</h3><p>With umask 027, a file requesting 0666 usually becomes 0640 and a directory requesting 0777 becomes 0750, absent a default ACL.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>umask 027
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>touch mask-demo &amp;&amp; stat -c %a mask-demo
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>640
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Try a fresh filename because touch does not reset the mode of an existing file. Change umask only in the intended shell.</p>
<h3 id="theory-summary">Summary</h3><p>A umask removes mode bits from the permissions an application requests for a new entry.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does changing umask update existing files?</strong> No. It applies during creation of new entries.</li>
<li><strong>What should you expect from <code>umask 027</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Try a fresh filename because touch does not reset the mode of an existing file. Change umask only in the intended shell.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man2/umask.2.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/interactive-permissions/s2">Related syllabus page</a></li>
<li><a href="#/permissions/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A umask removes mode bits from the permissions an application requests for a new entry.","With umask 027, a file requesting 0666 usually becomes 0640 and a directory requesting 0777 becomes 0750, absent a default ACL.","Try a fresh filename because touch does not reset the mode of an existing file. Change umask only in the intended shell."],takeaway:"No. It applies during creation of new entries."}},"m03/core-permissions/s8":{markdown:`## Core concept

Special mode bits affect execution, group inheritance or removal in shared directories.

## How it works

Setuid can set a program's effective UID. Setgid on directories passes the group to new entries. Sticky directories restrict removal by other users.

## Syntax and worked examples

\`\`\`bash
chmod g+s team
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
stat -c %a /tmp
\`\`\`

Example output

\`\`\`text
1777
\`\`\`

## Troubleshoot and verify

Do not set setuid on untrusted programs. Verify special bits using stat and inspect who owns the affected entries.

## Summary

Special mode bits affect execution, group inheritance or removal in shared directories.

## Review with answers

1. **What does the sticky bit limit in a shared directory?** It limits who may remove or rename entries.
2. **What should you expect from \`chmod g+s team\`?** [silent]
3. **What should you check before or after trying this?** Do not set setuid on untrusted programs. Verify special bits using stat and inspect who owns the affected entries.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/inode.7.html)
- [Related syllabus page](#/practice/theory/m03/interactive-permissions/s3)
- [Open the animated lesson and practice](#/permissions/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Special mode bits affect execution, group inheritance or removal in shared directories.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Setuid can set a program&#39;s effective UID. Setgid on directories passes the group to new entries. Sticky directories restrict removal by other users.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>chmod g+s team
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c %a /tmp
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1777
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Do not set setuid on untrusted programs. Verify special bits using stat and inspect who owns the affected entries.</p>
<h3 id="theory-summary">Summary</h3><p>Special mode bits affect execution, group inheritance or removal in shared directories.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does the sticky bit limit in a shared directory?</strong> It limits who may remove or rename entries.</li>
<li><strong>What should you expect from <code>chmod g+s team</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Do not set setuid on untrusted programs. Verify special bits using stat and inspect who owns the affected entries.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/inode.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/interactive-permissions/s3">Related syllabus page</a></li>
<li><a href="#/permissions/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Special mode bits affect execution, group inheritance or removal in shared directories.","Setuid can set a program's effective UID. Setgid on directories passes the group to new entries. Sticky directories restrict removal by other users.","Do not set setuid on untrusted programs. Verify special bits using stat and inspect who owns the affected entries."],takeaway:"It limits who may remove or rename entries."}},"m03/core-permissions/s9":{markdown:`## Core concept

An ACL adds permission entries for specific users and groups.

## How it works

getfacl shows entries. setfacl -m modifies them. The ACL mask limits effective access for named entries and the owning group.

## Syntax and worked examples

\`\`\`bash
setfacl -m u:alex:r-- notes.txt
\`\`\`

Example output

\`\`\`text
[silent]
\`\`\`

\`\`\`bash
getfacl notes.txt
\`\`\`

Example output

\`\`\`text
[may include user:alex:r--]
\`\`\`

## Troubleshoot and verify

Check effective ACL permissions and parent traversal. Both tools are commonly provided by the acl package.

## Summary

An ACL adds permission entries for specific users and groups.

## Review with answers

1. **What can make an ACL entry’s effective permissions narrower?** The ACL mask can limit named users, named groups and the owning group.
2. **What should you expect from \`setfacl -m u:alex:r-- notes.txt\`?** [silent]
3. **What should you check before or after trying this?** Check effective ACL permissions and parent traversal. Both tools are commonly provided by the acl package.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/acl.5.html)
- [Related syllabus page](#/practice/theory/m03/interactive-permissions/s4)
- [Open the animated lesson and practice](#/permissions/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>An ACL adds permission entries for specific users and groups.</p>
<h3 id="theory-how-it-works">How it works</h3><p>getfacl shows entries. setfacl -m modifies them. The ACL mask limits effective access for named entries and the owning group.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>setfacl -m u:alex:r-- notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getfacl notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[may include user:alex:r--]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check effective ACL permissions and parent traversal. Both tools are commonly provided by the acl package.</p>
<h3 id="theory-summary">Summary</h3><p>An ACL adds permission entries for specific users and groups.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What can make an ACL entry’s effective permissions narrower?</strong> The ACL mask can limit named users, named groups and the owning group.</li>
<li><strong>What should you expect from <code>setfacl -m u:alex:r-- notes.txt</code>?</strong> [silent]</li>
<li><strong>What should you check before or after trying this?</strong> Check effective ACL permissions and parent traversal. Both tools are commonly provided by the acl package.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man5/acl.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/interactive-permissions/s4">Related syllabus page</a></li>
<li><a href="#/permissions/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["An ACL adds permission entries for specific users and groups.","getfacl shows entries. setfacl -m modifies them. The ACL mask limits effective access for named entries and the owning group.","Check effective ACL permissions and parent traversal. Both tools are commonly provided by the acl package."],takeaway:"The ACL mask can limit named users, named groups and the owning group."}},"m03/core-permissions/s10":{markdown:`## Core concept

Check identity, path traversal, file mode and extended policy when debugging access.

## How it works

Use id to examine current credentials and stat to see mode and ownership. Check ACLs if the mode does not explain the result.

## Syntax and worked examples

\`\`\`bash
id -un
\`\`\`

Example output

\`\`\`text
alex
\`\`\`

\`\`\`bash
stat -c '%a %U %G' notes.txt
\`\`\`

Example output

\`\`\`text
640 alex devteam
\`\`\`

## Troubleshoot and verify

Keep permission changes narrow and verify them from the affected user’s session.

## Summary

Check identity, path traversal, file mode and extended policy when debugging access.

## Review with answers

1. **How should you verify a permission change?** Check it from the session that needs access.
2. **What should you expect from \`id -un\`?** alex
3. **What should you check before or after trying this?** Keep permission changes narrow and verify them from the affected user’s session.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/stat.1.html)
- [Related syllabus page](#/practice/theory/m03/p14/s1)
- [Open the animated lesson and practice](#/permissions/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Check identity, path traversal, file mode and extended policy when debugging access.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use id to examine current credentials and stat to see mode and ownership. Check ACLs if the mode does not explain the result.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -un
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>stat -c &#39;%a %U %G&#39; notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>640 alex devteam
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Keep permission changes narrow and verify them from the affected user’s session.</p>
<h3 id="theory-summary">Summary</h3><p>Check identity, path traversal, file mode and extended policy when debugging access.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How should you verify a permission change?</strong> Check it from the session that needs access.</li>
<li><strong>What should you expect from <code>id -un</code>?</strong> alex</li>
<li><strong>What should you check before or after trying this?</strong> Keep permission changes narrow and verify them from the affected user’s session.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/stat.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m03/p14/s1">Related syllabus page</a></li>
<li><a href="#/permissions/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Check identity, path traversal, file mode and extended policy when debugging access.","Use id to examine current credentials and stat to see mode and ownership. Check ACLs if the mode does not explain the result.","Keep permission changes narrow and verify them from the affected user’s session."],takeaway:"Check it from the session that needs access."}}},a={"m04/interactive-processes/s1":{markdown:`# Process states & the PID tree

A PID names a running or recently exited process. Its PPID identifies its parent. Process states include running R, sleeping S, uninterruptible wait D, stopped T and zombie Z.

A zombie already exited and is waiting for its parent to collect its status. Its parent relation matters when investigating reaping. A new process may reuse a PID later.

$ ps -p 3120 -o pid,ppid,stat
PID   PPID  STAT
3120  2817  R

$ ps -p 3891 -o pid,stat,comm
PID   STAT  COMMAND
3891  Z     report-worker

$ ps -p 3891 -o pid,ppid,stat
PID   PPID  STAT
3891  2817  Z`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>A PID names a running or recently exited process. Its PPID identifies its parent. Process states include running <code>R</code>, sleeping <code>S</code>, uninterruptible wait <code>D</code>, stopped <code>T</code> and zombie <code>Z</code>.</p><p>A zombie already exited and is waiting for its parent to collect its status. Its parent relation matters when investigating reaping. A new process may reuse a PID later.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ps -p 3120 -o pid,ppid,stat
PID   PPID  STAT
3120  2817  R

$ ps -p 3891 -o pid,stat,comm
PID   STAT  COMMAND
3891  Z     report-worker

$ ps -p 3891 -o pid,ppid,stat
PID   PPID  STAT
3891  2817  Z</code></pre><p><a href="#/processes/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p2/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s2":{markdown:`# /proc & htop

/proc/PID/status exposes fields such as Name, State and PPid. It is generated from kernel state and disappears when the process is gone.

htop is an interactive process viewer that can sort by resource use or display a tree. Installation is separate on many systems. The simulator displays a snapshot.

$ cat /proc/3120/status
Name:	python
State:	R (running)
Pid:	3120
PPid:	2817

$ htop
top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71
Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie
%Cpu(s): 48.0 us, 0.0 sy, 0.0 ni, 52.0 id, 0.0 wa, 0.0 hi, 0.0 si, 0.0 st
MiB Mem :  8192.0 total, 5780.0 free, 2412.0 used, 0.0 buff/cache
MiB Swap:     0.0 total,    0.0 free,    0.0 used.

$ cat /proc/3120/comm
python`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>/proc/PID/status</code> exposes fields such as Name, State and PPid. It is generated from kernel state and disappears when the process is gone.</p><p><code>htop</code> is an interactive process viewer that can sort by resource use or display a tree. Installation is separate on many systems. The simulator displays a snapshot.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ cat /proc/3120/status
Name:	python
State:	R (running)
Pid:	3120
PPid:	2817

$ htop
top - 10:42:00 up 2 days, 1 user, load average: 1.21, 0.98, 0.71
Tasks: 6 total, 1 running, 5 sleeping, 0 stopped, 0 zombie
%Cpu(s): 48.0 us, 0.0 sy, 0.0 ni, 52.0 id, 0.0 wa, 0.0 hi, 0.0 si, 0.0 st
MiB Mem :  8192.0 total, 5780.0 free, 2412.0 used, 0.0 buff/cache
MiB Swap:     0.0 total,    0.0 free,    0.0 used.

$ cat /proc/3120/comm
python</code></pre><p><a href="#/processes/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p11/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s3":{markdown:`# pgrep & pkill

pgrep lists matching PIDs. The -x flag matches a process name exactly. -a displays arguments, while -f changes matching to the full command line.

pkill signals the matching processes. Preview the same selection with pgrep first to avoid signalling an adjacent workload.

$ pgrep -ax python
3120 python train.py

$ pkill -TERM -x sleep

$ pgrep -af backup.sh
3301 /bin/bash backup.sh`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>pgrep</code> lists matching PIDs. The <code>-x</code> flag matches a process name exactly. <code>-a</code> displays arguments, while <code>-f</code> changes matching to the full command line.</p><p><code>pkill</code> signals the matching processes. Preview the same selection with pgrep first to avoid signalling an adjacent workload.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ pgrep -ax python
3120 python train.py

$ pkill -TERM -x sleep

$ pgrep -af backup.sh
3301 /bin/bash backup.sh</code></pre><p><a href="#/processes/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p7/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s4":{markdown:`# nohup & disown

nohup arranges for a process to ignore SIGHUP. When output is still a terminal it normally goes to nohup.out. Use & to start the command in the background.

disown removes a job from Bash’s job table without stopping it. For managed long-running production work prefer a supervisor that can report status and restart failures.

$ nohup sleep 300 &
[1] 3302
! nohup: ignoring input and appending output to 'nohup.out'

$ sleep 180 &
$ disown %1

$ nohup sleep 90 &
$ ls nohup.out
nohup.out`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>nohup</code> arranges for a process to ignore SIGHUP. When output is still a terminal it normally goes to <code>nohup.out</code>. Use <code>&amp;</code> to start the command in the background.</p><p><code>disown</code> removes a job from Bash’s job table without stopping it. For managed long-running production work prefer a supervisor that can report status and restart failures.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ nohup sleep 300 &amp;
[1] 3302
! nohup: ignoring input and appending output to 'nohup.out'

$ sleep 180 &amp;
$ disown %1

$ nohup sleep 90 &amp;
$ ls nohup.out
nohup.out</code></pre><p><a href="#/processes/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p9/s1">Read the related syllabus reference</a></p>`},"m04/interactive-processes/s5":{markdown:`# Troubleshoot a runaway process

Start with a CPU-ranked snapshot and verify the target’s PID and command. A CPU percentage is an observation over a sampling interval, so compare the same workload before and after.

A positive nice value lowers scheduling weight under contention. Prefer a graceful stop and verify that the exact process went away before escalating.

$ ps aux --sort=-%cpu
USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND
alex  3120  92.0  6.1   724000  511705  pts/0  R     10:00  0:00  python train.py
alex  3301  4.2   9.2   864000  771752  pts/0  S     10:00  0:00  /bin/bash backup.sh
alex  2321  3.4   0.2   0       0       pts/0  S     10:00  0:00  gzip -c report.log
root  1     0.0   0.0   0       0       ?      Ss    10:00  0:00  /sbin/init

$ renice -n 10 -p 3120
3120 (process ID) old priority 0, new priority 10

$ ps -p 3120 -o pid,comm
$ kill -TERM 3120`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Start with a CPU-ranked snapshot and verify the target’s PID and command. A CPU percentage is an observation over a sampling interval, so compare the same workload before and after.</p><p>A positive nice value lowers scheduling weight under contention. Prefer a graceful stop and verify that the exact process went away before escalating.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ ps aux --sort=-%cpu
USER  PID   %CPU  %MEM  VSZ     RSS     TTY    STAT  START  TIME  COMMAND
alex  3120  92.0  6.1   724000  511705  pts/0  R     10:00  0:00  python train.py
alex  3301  4.2   9.2   864000  771752  pts/0  S     10:00  0:00  /bin/bash backup.sh
alex  2321  3.4   0.2   0       0       pts/0  S     10:00  0:00  gzip -c report.log
root  1     0.0   0.0   0       0       ?      Ss    10:00  0:00  /sbin/init

$ renice -n 10 -p 3120
3120 (process ID) old priority 0, new priority 10

$ ps -p 3120 -o pid,comm
$ kill -TERM 3120</code></pre><p><a href="#/processes/11">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m04/p15/s1">Read the related syllabus reference</a></p>`},"m04/core-processes/s1":{markdown:`## Core concept

A process is a running instance of a program.

## How it works

The kernel assigns a PID and tracks its parent, state and resource use.

## Syntax and worked examples

\`\`\`bash
ps -p "$$" -o comm=
\`\`\`

Example output

\`\`\`text
bash
\`\`\`

\`\`\`bash
ps -p "$$" -o stat=
\`\`\`

Example output

\`\`\`text
Ss
\`\`\`

## Troubleshoot and verify

PIDs get reused. Inspect the process name and owner before taking action.

## Summary

A process is a running instance of a program.

## Review with answers

1. **Why is a PID alone insufficient when targeting a task?** PIDs can be reused. Verify the name and owner too.
2. **What should you expect from \`ps -p "$$" -o comm=\`?** bash
3. **What should you check before or after trying this?** PIDs get reused. Inspect the process name and owner before taking action.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ps.1.html)
- [Related syllabus page](#/practice/theory/m04/p1/s1)
- [Open the animated lesson and practice](#/processes/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A process is a running instance of a program.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The kernel assigns a PID and tracks its parent, state and resource use.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p &quot;$$&quot; -o comm=
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p &quot;$$&quot; -o stat=
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Ss
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>PIDs get reused. Inspect the process name and owner before taking action.</p>
<h3 id="theory-summary">Summary</h3><p>A process is a running instance of a program.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why is a PID alone insufficient when targeting a task?</strong> PIDs can be reused. Verify the name and owner too.</li>
<li><strong>What should you expect from <code>ps -p &quot;$$&quot; -o comm=</code>?</strong> bash</li>
<li><strong>What should you check before or after trying this?</strong> PIDs get reused. Inspect the process name and owner before taking action.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ps.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p1/s1">Related syllabus page</a></li>
<li><a href="#/processes/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A process is a running instance of a program.","The kernel assigns a PID and tracks its parent, state and resource use.","PIDs get reused. Inspect the process name and owner before taking action."],takeaway:"PIDs can be reused. Verify the name and owner too."}},"m04/core-processes/s2":{markdown:`## Core concept

Processes form a parent and child tree.

## How it works

A child may be runnable, sleeping or already exited. A zombie has exited and awaits collection of its status.

## Syntax and worked examples

\`\`\`bash
ps -p "$$" -o pid,ppid,stat,comm
\`\`\`

Example output

\`\`\`text
[shell row with its parent PID]
\`\`\`

\`\`\`bash
ps -e -o pid,ppid,stat,comm --forest
\`\`\`

Example output

\`\`\`text
[process tree]
\`\`\`

## Troubleshoot and verify

Check the parent before diagnosing a zombie. A signal cannot terminate something that has already exited.

## Summary

Processes form a parent and child tree.

## Review with answers

1. **What is a zombie process?** It has exited and its parent has not yet collected its exit status.
2. **What should you expect from \`ps -p "$$" -o pid,ppid,stat,comm\`?** [shell row with its parent PID]
3. **What should you check before or after trying this?** Check the parent before diagnosing a zombie. A signal cannot terminate something that has already exited.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ps.1.html)
- [Related syllabus page](#/practice/theory/m04/interactive-processes/s1)
- [Open the animated lesson and practice](#/processes/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Processes form a parent and child tree.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A child may be runnable, sleeping or already exited. A zombie has exited and awaits collection of its status.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p &quot;$$&quot; -o pid,ppid,stat,comm
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[shell row with its parent PID]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -e -o pid,ppid,stat,comm --forest
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[process tree]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check the parent before diagnosing a zombie. A signal cannot terminate something that has already exited.</p>
<h3 id="theory-summary">Summary</h3><p>Processes form a parent and child tree.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What is a zombie process?</strong> It has exited and its parent has not yet collected its exit status.</li>
<li><strong>What should you expect from <code>ps -p &quot;$$&quot; -o pid,ppid,stat,comm</code>?</strong> [shell row with its parent PID]</li>
<li><strong>What should you check before or after trying this?</strong> Check the parent before diagnosing a zombie. A signal cannot terminate something that has already exited.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ps.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/interactive-processes/s1">Related syllabus page</a></li>
<li><a href="#/processes/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Processes form a parent and child tree.","A child may be runnable, sleeping or already exited. A zombie has exited and awaits collection of its status.","Check the parent before diagnosing a zombie. A signal cannot terminate something that has already exited."],takeaway:"It has exited and its parent has not yet collected its exit status."}},"m04/core-processes/s3":{markdown:`## Core concept

ps takes a snapshot of processes.

## How it works

-p selects a PID and -o selects columns. -e selects all processes visible to ps.

## Syntax and worked examples

\`\`\`bash
ps -p "$$" -o comm=
\`\`\`

Example output

\`\`\`text
bash
\`\`\`

\`\`\`bash
ps -e -o pid,comm
\`\`\`

Example output

\`\`\`text
[one row per visible process]
\`\`\`

## Troubleshoot and verify

Different ps option styles can select different processes. Use explicit columns in checks and scripts.

## Summary

ps takes a snapshot of processes.

## Review with answers

1. **How do you pick the output columns in ps?** Pass the field names with -o.
2. **What should you expect from \`ps -p "$$" -o comm=\`?** bash
3. **What should you check before or after trying this?** Different ps option styles can select different processes. Use explicit columns in checks and scripts.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ps.1.html)
- [Related syllabus page](#/practice/theory/m04/p4/s1)
- [Open the animated lesson and practice](#/processes/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>ps takes a snapshot of processes.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-p selects a PID and -o selects columns. -e selects all processes visible to ps.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p &quot;$$&quot; -o comm=
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -e -o pid,comm
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[one row per visible process]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Different ps option styles can select different processes. Use explicit columns in checks and scripts.</p>
<h3 id="theory-summary">Summary</h3><p>ps takes a snapshot of processes.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you pick the output columns in ps?</strong> Pass the field names with -o.</li>
<li><strong>What should you expect from <code>ps -p &quot;$$&quot; -o comm=</code>?</strong> bash</li>
<li><strong>What should you check before or after trying this?</strong> Different ps option styles can select different processes. Use explicit columns in checks and scripts.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ps.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p4/s1">Related syllabus page</a></li>
<li><a href="#/processes/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["ps takes a snapshot of processes.","-p selects a PID and -o selects columns. -e selects all processes visible to ps.","Different ps option styles can select different processes. Use explicit columns in checks and scripts."],takeaway:"Pass the field names with -o."}},"m04/core-processes/s4":{markdown:`## Core concept

top updates a process list repeatedly.

## How it works

The interactive P key sorts by CPU and M sorts by memory. Use q to exit.

## Syntax and worked examples

\`\`\`bash
top
\`\`\`

Example output

\`\`\`text
[live process view]
\`\`\`

\`\`\`bash
top -b -n 1
\`\`\`

Example output

\`\`\`text
[one batch-mode sample]
\`\`\`

## Troubleshoot and verify

Treat one spike as a clue. Compare several samples and identify the exact PID before intervening.

## Summary

top updates a process list repeatedly.

## Review with answers

1. **Which key sorts interactive top by CPU?** Press uppercase P.
2. **What should you expect from \`top\`?** [live process view]
3. **What should you check before or after trying this?** Treat one spike as a clue. Compare several samples and identify the exact PID before intervening.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/top.1.html)
- [Related syllabus page](#/practice/theory/m04/p5/s1)
- [Open the animated lesson and practice](#/processes/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>top updates a process list repeatedly.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The interactive P key sorts by CPU and M sorts by memory. Use q to exit.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[live process view]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -b -n 1
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[one batch-mode sample]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Treat one spike as a clue. Compare several samples and identify the exact PID before intervening.</p>
<h3 id="theory-summary">Summary</h3><p>top updates a process list repeatedly.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which key sorts interactive top by CPU?</strong> Press uppercase P.</li>
<li><strong>What should you expect from <code>top</code>?</strong> [live process view]</li>
<li><strong>What should you check before or after trying this?</strong> Treat one spike as a clue. Compare several samples and identify the exact PID before intervening.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/top.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p5/s1">Related syllabus page</a></li>
<li><a href="#/processes/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["top updates a process list repeatedly.","The interactive P key sorts by CPU and M sorts by memory. Use q to exit.","Treat one spike as a clue. Compare several samples and identify the exact PID before intervening."],takeaway:"Press uppercase P."}},"m04/core-processes/s5":{markdown:`## Core concept

The /proc filesystem exposes kernel process information. htop provides an interactive view.

## How it works

Each visible process has a /proc/PID directory. Some fields are restricted by permission or namespace.

## Syntax and worked examples

\`\`\`bash
cat /proc/$$/comm
\`\`\`

Example output

\`\`\`text
bash
\`\`\`

\`\`\`bash
htop
\`\`\`

Example output

\`\`\`text
[live process list if installed]
\`\`\`

## Troubleshoot and verify

A /proc directory can disappear when a process exits. Use ps if htop is absent from a minimal image.

## Summary

The /proc filesystem exposes kernel process information. htop provides an interactive view.

## Review with answers

1. **Why can a PID's /proc directory disappear?** The process may have exited since the previous check.
2. **What should you expect from \`cat /proc/$$/comm\`?** bash
3. **What should you check before or after trying this?** A /proc directory can disappear when a process exits. Use ps if htop is absent from a minimal image.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/proc.5.html)
- [Related syllabus page](#/practice/theory/m04/interactive-processes/s2)
- [Open the animated lesson and practice](#/processes/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>The /proc filesystem exposes kernel process information. htop provides an interactive view.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Each visible process has a /proc/PID directory. Some fields are restricted by permission or namespace.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/$$/comm
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>htop
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[live process list if installed]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>A /proc directory can disappear when a process exits. Use ps if htop is absent from a minimal image.</p>
<h3 id="theory-summary">Summary</h3><p>The /proc filesystem exposes kernel process information. htop provides an interactive view.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why can a PID&#39;s /proc directory disappear?</strong> The process may have exited since the previous check.</li>
<li><strong>What should you expect from <code>cat /proc/$$/comm</code>?</strong> bash</li>
<li><strong>What should you check before or after trying this?</strong> A /proc directory can disappear when a process exits. Use ps if htop is absent from a minimal image.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man5/proc.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/interactive-processes/s2">Related syllabus page</a></li>
<li><a href="#/processes/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["The /proc filesystem exposes kernel process information. htop provides an interactive view.","Each visible process has a /proc/PID directory. Some fields are restricted by permission or namespace.","A /proc directory can disappear when a process exits. Use ps if htop is absent from a minimal image."],takeaway:"The process may have exited since the previous check."}},"m04/core-processes/s6":{markdown:`## Core concept

Signals notify a process of an event or ask it to stop.

## How it works

TERM is a request the process can handle. KILL forces termination without allowing cleanup.

## Syntax and worked examples

\`\`\`bash
kill -0 "$$"
\`\`\`

Example output

\`\`\`text
[silent on success]
\`\`\`

\`\`\`bash
kill -l TERM
\`\`\`

Example output

\`\`\`text
15
\`\`\`

## Troubleshoot and verify

Identify a disposable lab process before sending TERM. Reserve KILL for a confirmed problem because it prevents cleanup.

## Summary

Signals notify a process of an event or ask it to stop.

## Review with answers

1. **Why try TERM before KILL?** TERM gives a cooperating process a chance to clean up.
2. **What should you expect from \`kill -0 "$$"\`?** [silent on success]
3. **What should you check before or after trying this?** Identify a disposable lab process before sending TERM. Reserve KILL for a confirmed problem because it prevents cleanup.

## References

- [Official documentation](https://man7.org/linux/man-pages/man7/signal.7.html)
- [Related syllabus page](#/practice/theory/m04/p7/s3)
- [Open the animated lesson and practice](#/processes/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Signals notify a process of an event or ask it to stop.</p>
<h3 id="theory-how-it-works">How it works</h3><p>TERM is a request the process can handle. KILL forces termination without allowing cleanup.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -0 &quot;$$&quot;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent on success]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -l TERM
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>15
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Identify a disposable lab process before sending TERM. Reserve KILL for a confirmed problem because it prevents cleanup.</p>
<h3 id="theory-summary">Summary</h3><p>Signals notify a process of an event or ask it to stop.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why try TERM before KILL?</strong> TERM gives a cooperating process a chance to clean up.</li>
<li><strong>What should you expect from <code>kill -0 &quot;$$&quot;</code>?</strong> [silent on success]</li>
<li><strong>What should you check before or after trying this?</strong> Identify a disposable lab process before sending TERM. Reserve KILL for a confirmed problem because it prevents cleanup.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man7/signal.7.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p7/s3">Related syllabus page</a></li>
<li><a href="#/processes/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Signals notify a process of an event or ask it to stop.","TERM is a request the process can handle. KILL forces termination without allowing cleanup.","Identify a disposable lab process before sending TERM. Reserve KILL for a confirmed problem because it prevents cleanup."],takeaway:"TERM gives a cooperating process a chance to clean up."}},"m04/core-processes/s7":{markdown:`## Core concept

pgrep finds PIDs by process name or full command line. pkill signals matching processes.

## How it works

-x requires an exact match. -f matches the command line and can include unintended processes.

## Syntax and worked examples

\`\`\`bash
pgrep -ax sleep
\`\`\`

Example output

\`\`\`text
4211 sleep 60
\`\`\`

\`\`\`bash
pkill -x -TERM sleep
\`\`\`

Example output

\`\`\`text
[silent if successful]
\`\`\`

## Troubleshoot and verify

The second example is for an isolated lab. Preview all matches and prefer signaling a verified PID on a shared system.

## Summary

pgrep finds PIDs by process name or full command line. pkill signals matching processes.

## Review with answers

1. **Why preview pgrep candidates before using pkill?** A matching pattern can select more processes than expected.
2. **What should you expect from \`pgrep -ax sleep\`?** 4211 sleep 60
3. **What should you check before or after trying this?** The second example is for an isolated lab. Preview all matches and prefer signaling a verified PID on a shared system.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/pgrep.1.html)
- [Related syllabus page](#/practice/theory/m04/interactive-processes/s3)
- [Open the animated lesson and practice](#/processes/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>pgrep finds PIDs by process name or full command line. pkill signals matching processes.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-x requires an exact match. -f matches the command line and can include unintended processes.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep -ax sleep
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>4211 sleep 60
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pkill -x -TERM sleep
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[silent if successful]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>The second example is for an isolated lab. Preview all matches and prefer signaling a verified PID on a shared system.</p>
<h3 id="theory-summary">Summary</h3><p>pgrep finds PIDs by process name or full command line. pkill signals matching processes.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why preview pgrep candidates before using pkill?</strong> A matching pattern can select more processes than expected.</li>
<li><strong>What should you expect from <code>pgrep -ax sleep</code>?</strong> 4211 sleep 60</li>
<li><strong>What should you check before or after trying this?</strong> The second example is for an isolated lab. Preview all matches and prefer signaling a verified PID on a shared system.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/pgrep.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/interactive-processes/s3">Related syllabus page</a></li>
<li><a href="#/processes/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["pgrep finds PIDs by process name or full command line. pkill signals matching processes.","-x requires an exact match. -f matches the command line and can include unintended processes.","The second example is for an isolated lab. Preview all matches and prefer signaling a verified PID on a shared system."],takeaway:"A matching pattern can select more processes than expected."}},"m04/core-processes/s8":{markdown:`## Core concept

Niceness influences normal CPU scheduling priority.

## How it works

A larger nice value means the task is nicer to other runnable tasks and may receive less CPU time under contention.

## Syntax and worked examples

\`\`\`bash
nice -n 10 sleep 60
\`\`\`

Example output

\`\`\`text
[runs quietly for 60 seconds]
\`\`\`

\`\`\`bash
ps -C sleep -o ni,comm
\`\`\`

Example output

\`\`\`text
[a sleep process with nice value 10 when launched from nice 0]
\`\`\`

## Troubleshoot and verify

Use ps to check niceness and compare CPU samples. Raising priority typically requires permission.

## Summary

Niceness influences normal CPU scheduling priority.

## Review with answers

1. **What does a larger nice value normally do under contention?** It lowers a normal process’s scheduling priority relative to peers.
2. **What should you expect from \`nice -n 10 sleep 60\`?** [runs quietly for 60 seconds]
3. **What should you check before or after trying this?** Use ps to check niceness and compare CPU samples. Raising priority typically requires permission.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/nice.1.html)
- [Related syllabus page](#/practice/theory/m04/p10/s1)
- [Open the animated lesson and practice](#/processes/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Niceness influences normal CPU scheduling priority.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A larger nice value means the task is nicer to other runnable tasks and may receive less CPU time under contention.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nice -n 10 sleep 60
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[runs quietly for 60 seconds]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -C sleep -o ni,comm
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[a sleep process with nice value 10 when launched from nice 0]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use ps to check niceness and compare CPU samples. Raising priority typically requires permission.</p>
<h3 id="theory-summary">Summary</h3><p>Niceness influences normal CPU scheduling priority.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does a larger nice value normally do under contention?</strong> It lowers a normal process’s scheduling priority relative to peers.</li>
<li><strong>What should you expect from <code>nice -n 10 sleep 60</code>?</strong> [runs quietly for 60 seconds]</li>
<li><strong>What should you check before or after trying this?</strong> Use ps to check niceness and compare CPU samples. Raising priority typically requires permission.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/nice.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p10/s1">Related syllabus page</a></li>
<li><a href="#/processes/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Niceness influences normal CPU scheduling priority.","A larger nice value means the task is nicer to other runnable tasks and may receive less CPU time under contention.","Use ps to check niceness and compare CPU samples. Raising priority typically requires permission."],takeaway:"It lowers a normal process’s scheduling priority relative to peers."}},"m04/core-processes/s9":{markdown:`## Core concept

Bash job control moves tasks between foreground and background.

## How it works

A trailing & starts a job in the background. fg brings a job forward and bg resumes a stopped job in the background.

## Syntax and worked examples

\`\`\`bash
sleep 60 &
\`\`\`

Example output

\`\`\`text
[1] 4211
\`\`\`

\`\`\`bash
jobs -l
\`\`\`

Example output

\`\`\`text
[1]+ 4211 Running sleep 60 &
\`\`\`

## Troubleshoot and verify

Job numbers apply only within the current shell. Use jobs before selecting %1 or another job.

## Summary

Bash job control moves tasks between foreground and background.

## Review with answers

1. **Where are Bash job numbers meaningful?** They are local to the shell that created the jobs.
2. **What should you expect from \`sleep 60 &\`?** [1] 4211
3. **What should you check before or after trying this?** Job numbers apply only within the current shell. Use jobs before selecting %1 or another job.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)
- [Related syllabus page](#/practice/theory/m04/p8/s2)
- [Open the animated lesson and practice](#/processes/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Bash job control moves tasks between foreground and background.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A trailing &amp; starts a job in the background. fg brings a job forward and bg resumes a stopped job in the background.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sleep 60 &amp;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[1] 4211
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>jobs -l
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[1]+ 4211 Running sleep 60 &amp;
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Job numbers apply only within the current shell. Use jobs before selecting %1 or another job.</p>
<h3 id="theory-summary">Summary</h3><p>Bash job control moves tasks between foreground and background.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Where are Bash job numbers meaningful?</strong> They are local to the shell that created the jobs.</li>
<li><strong>What should you expect from <code>sleep 60 &amp;</code>?</strong> [1] 4211</li>
<li><strong>What should you check before or after trying this?</strong> Job numbers apply only within the current shell. Use jobs before selecting %1 or another job.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p8/s2">Related syllabus page</a></li>
<li><a href="#/processes/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Bash job control moves tasks between foreground and background.","A trailing & starts a job in the background. fg brings a job forward and bg resumes a stopped job in the background.","Job numbers apply only within the current shell. Use jobs before selecting %1 or another job."],takeaway:"They are local to the shell that created the jobs."}},"m04/core-processes/s10":{markdown:`## Core concept

nohup starts a command with hangup ignored. disown changes how Bash tracks an existing job.

## How it works

A trailing & is separate from nohup. In Bash, disown -h marks a job so Bash does not send it HUP.

## Syntax and worked examples

\`\`\`bash
nohup sleep 60 </dev/null >sleep.log 2>&1 &
\`\`\`

Example output

\`\`\`text
[1] 4211
\`\`\`

\`\`\`bash
jobs -l
\`\`\`

Example output

\`\`\`text
[a background job for the command]
\`\`\`

## Troubleshoot and verify

Redirect output deliberately and confirm the process with ps. Use a service manager for long-running production workloads.

## Summary

nohup starts a command with hangup ignored. disown changes how Bash tracks an existing job.

## Review with answers

1. **Does nohup put a command into the background?** No. Add a trailing ampersand separately when appropriate.
2. **What should you expect from \`nohup sleep 60 </dev/null >sleep.log 2>&1 &\`?** [1] 4211
3. **What should you check before or after trying this?** Redirect output deliberately and confirm the process with ps. Use a service manager for long-running production workloads.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/nohup.1.html)
- [Related syllabus page](#/practice/theory/m04/interactive-processes/s4)
- [Open the animated lesson and practice](#/processes/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>nohup starts a command with hangup ignored. disown changes how Bash tracks an existing job.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A trailing &amp; is separate from nohup. In Bash, disown -h marks a job so Bash does not send it HUP.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nohup sleep 60 &lt;/dev/null &gt;sleep.log 2&gt;&amp;1 &amp;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[1] 4211
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>jobs -l
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[a background job for the command]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Redirect output deliberately and confirm the process with ps. Use a service manager for long-running production workloads.</p>
<h3 id="theory-summary">Summary</h3><p>nohup starts a command with hangup ignored. disown changes how Bash tracks an existing job.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does nohup put a command into the background?</strong> No. Add a trailing ampersand separately when appropriate.</li>
<li><strong>What should you expect from <code>nohup sleep 60 &lt;/dev/null &gt;sleep.log 2&gt;&amp;1 &amp;</code>?</strong> [1] 4211</li>
<li><strong>What should you check before or after trying this?</strong> Redirect output deliberately and confirm the process with ps. Use a service manager for long-running production workloads.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/nohup.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/interactive-processes/s4">Related syllabus page</a></li>
<li><a href="#/processes/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["nohup starts a command with hangup ignored. disown changes how Bash tracks an existing job.","A trailing & is separate from nohup. In Bash, disown -h marks a job so Bash does not send it HUP.","Redirect output deliberately and confirm the process with ps. Use a service manager for long-running production workloads."],takeaway:"No. Add a trailing ampersand separately when appropriate."}},"m04/core-processes/s11":{markdown:`## Core concept

A runaway process consumes resources or fails to make useful progress.

## How it works

Check repeated CPU samples and look up the owner and parent. Use the owning service manager for a supervised process.

## Syntax and worked examples

\`\`\`bash
ps -p 4211 -o pid,ppid,user,comm
\`\`\`

Example output

\`\`\`text
[identity and parent of the selected task]
\`\`\`

\`\`\`bash
top -b -n 1 -p 4211
\`\`\`

Example output

\`\`\`text
[sample for the selected PID]
\`\`\`

## Troubleshoot and verify

Notify the owner and use graceful termination first when authorized. Check that a supervisor has not simply restarted it.

## Summary

A runaway process consumes resources or fails to make useful progress.

## Review with answers

1. **What should you compare before declaring a process runaway?** Compare several resource samples against the job’s expected behavior.
2. **What should you expect from \`ps -p 4211 -o pid,ppid,user,comm\`?** [identity and parent of the selected task]
3. **What should you check before or after trying this?** Notify the owner and use graceful termination first when authorized. Check that a supervisor has not simply restarted it.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/top.1.html)
- [Related syllabus page](#/practice/theory/m04/interactive-processes/s5)
- [Open the animated lesson and practice](#/processes/11)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A runaway process consumes resources or fails to make useful progress.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Check repeated CPU samples and look up the owner and parent. Use the owning service manager for a supervised process.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p 4211 -o pid,ppid,user,comm
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[identity and parent of the selected task]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -b -n 1 -p 4211
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[sample for the selected PID]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Notify the owner and use graceful termination first when authorized. Check that a supervisor has not simply restarted it.</p>
<h3 id="theory-summary">Summary</h3><p>A runaway process consumes resources or fails to make useful progress.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What should you compare before declaring a process runaway?</strong> Compare several resource samples against the job’s expected behavior.</li>
<li><strong>What should you expect from <code>ps -p 4211 -o pid,ppid,user,comm</code>?</strong> [identity and parent of the selected task]</li>
<li><strong>What should you check before or after trying this?</strong> Notify the owner and use graceful termination first when authorized. Check that a supervisor has not simply restarted it.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/top.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/interactive-processes/s5">Related syllabus page</a></li>
<li><a href="#/processes/11">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A runaway process consumes resources or fails to make useful progress.","Check repeated CPU samples and look up the owner and parent. Use the owning service manager for a supervised process.","Notify the owner and use graceful termination first when authorized. Check that a supervisor has not simply restarted it."],takeaway:"Compare several resource samples against the job’s expected behavior."}},"m04/core-processes/s12":{markdown:`## Core concept

Observe a process before changing it.

## How it works

Use ps for identity and top for trends. Select TERM for a cooperative stop and verify current state afterwards.

## Syntax and worked examples

\`\`\`bash
ps -p "$$" -o comm=
\`\`\`

Example output

\`\`\`text
bash
\`\`\`

\`\`\`bash
top -b -n 1 -p "$$"
\`\`\`

Example output

\`\`\`text
[sample for the current shell]
\`\`\`

## Troubleshoot and verify

A PID alone is insufficient evidence. Match name, owner and context before acting.

## Summary

Observe a process before changing it.

## Review with answers

1. **Which tool gives a snapshot of PID and owner?** Use ps with explicit output columns.
2. **What should you expect from \`ps -p "$$" -o comm=\`?** bash
3. **What should you check before or after trying this?** A PID alone is insufficient evidence. Match name, owner and context before acting.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ps.1.html)
- [Related syllabus page](#/practice/theory/m04/p18/s1)
- [Open the animated lesson and practice](#/processes/12)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Observe a process before changing it.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use ps for identity and top for trends. Select TERM for a cooperative stop and verify current state afterwards.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p &quot;$$&quot; -o comm=
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -b -n 1 -p &quot;$$&quot;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[sample for the current shell]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>A PID alone is insufficient evidence. Match name, owner and context before acting.</p>
<h3 id="theory-summary">Summary</h3><p>Observe a process before changing it.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which tool gives a snapshot of PID and owner?</strong> Use ps with explicit output columns.</li>
<li><strong>What should you expect from <code>ps -p &quot;$$&quot; -o comm=</code>?</strong> bash</li>
<li><strong>What should you check before or after trying this?</strong> A PID alone is insufficient evidence. Match name, owner and context before acting.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man1/ps.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m04/p18/s1">Related syllabus page</a></li>
<li><a href="#/processes/12">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Observe a process before changing it.","Use ps for identity and top for trends. Select TERM for a cooperative stop and verify current state afterwards.","A PID alone is insufficient evidence. Match name, owner and context before acting."],takeaway:"Use ps with explicit output columns."}}},o={"m08/interactive-services/s1":{markdown:`# List units & targets

systemctl list-units reports loaded units. Use --type=service or --type=target to narrow the list. list-unit-files reports installed unit files and enablement.

Targets group units for an operational state. get-default reads the configured boot target and does not change it.

$ systemctl list-units --type=target
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
basic.target    loaded active active basic.target
multi-user.target loaded active active multi-user.target

$ systemctl get-default
multi-user.target

$ systemctl --failed --type=service
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
nginx.service   loaded failed failed A high performance web server`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>systemctl list-units</code> reports loaded units. Use <code>--type=service</code> or <code>--type=target</code> to narrow the list. <code>list-unit-files</code> reports installed unit files and enablement.</p><p>Targets group units for an operational state. <code>get-default</code> reads the configured boot target and does not change it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ systemctl list-units --type=target
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
basic.target    loaded active active basic.target
multi-user.target loaded active active multi-user.target

$ systemctl get-default
multi-user.target

$ systemctl --failed --type=service
UNIT            LOAD   ACTIVE SUB     DESCRIPTION
nginx.service   loaded failed failed A high performance web server</code></pre><p><a href="#/services/3">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p5/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s2":{markdown:`# Restart policies

Restart=on-failure requests another start after a qualifying failure. Clean exit and explicit administrative stops have different semantics. RestartSec= can give the dependency or resource time to recover.

Rate limits still apply. Inspect the effective Restart property after changing a unit and use the journal to diagnose repeated failures.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure

$ sudo cp myapp.service /etc/systemd/system/myapp.service
$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=no' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>Restart=on-failure</code> requests another start after a qualifying failure. Clean exit and explicit administrative stops have different semantics. <code>RestartSec=</code> can give the dependency or resource time to recover.</p><p>Rate limits still apply. Inspect the effective <code>Restart</code> property after changing a unit and use the journal to diagnose repeated failures.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure

$ sudo cp myapp.service /etc/systemd/system/myapp.service
$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=no' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'Restart=on-failure' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Restart myapp
Restart=on-failure</code></pre><p><a href="#/services/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p10/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s3":{markdown:`# Dependencies & ordering

After= sets order when both units are in the transaction. Wants= adds a weak dependency and Requires= adds a stronger dependency. Ordering does not by itself pull in the other unit.

Inspect effective relationships with systemctl show -p After and systemctl list-dependencies. Network consumers that require an online network typically combine Wants and After for network-online.target.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'After=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p After myapp
After=network-online.target

$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Wants=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl list-dependencies myapp
myapp.service
network-online.target

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Requires=nginx.service' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Requires myapp
Requires=nginx.service`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>After=</code> sets order when both units are in the transaction. <code>Wants=</code> adds a weak dependency and <code>Requires=</code> adds a stronger dependency. Ordering does not by itself pull in the other unit.</p><p>Inspect effective relationships with <code>systemctl show -p After</code> and <code>systemctl list-dependencies</code>. Network consumers that require an online network typically combine Wants and After for <code>network-online.target</code>.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'After=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p After myapp
After=network-online.target

$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Wants=network-online.target' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl list-dependencies myapp
myapp.service
network-online.target

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Unit]' 'Requires=nginx.service' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p Requires myapp
Requires=nginx.service</code></pre><p><a href="#/services/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p11/s1">Read the related syllabus reference</a></p>`},"m08/interactive-services/s4":{markdown:`# Edit a unit safely

sudo systemctl edit NAME opens an administrator drop-in. A successful edit reloads unit definitions. Use systemctl cat NAME to show the main file and all loaded drop-in paths.

ProtectSystem=full makes system directories read-only for the service. NoNewPrivileges=yes prevents privilege gains through exec. Check requirements before applying hardening and restart affected services at the appropriate time.

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'NoNewPrivileges=yes' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p NoNewPrivileges myapp
NoNewPrivileges=yes

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'ProtectSystem=full' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p ProtectSystem myapp
ProtectSystem=full

$ systemctl cat myapp
# /etc/systemd/system/myapp.service
[Unit]
Description=My App
After=network.target
`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>sudo systemctl edit NAME</code> opens an administrator drop-in. A successful edit reloads unit definitions. Use <code>systemctl cat NAME</code> to show the main file and all loaded drop-in paths.</p><p><code>ProtectSystem=full</code> makes system directories read-only for the service. <code>NoNewPrivileges=yes</code> prevents privilege gains through exec. Check requirements before applying hardening and restart affected services at the appropriate time.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'NoNewPrivileges=yes' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p NoNewPrivileges myapp
NoNewPrivileges=yes

$ sudo systemctl daemon-reload
$ sudo mkdir -p /etc/systemd/system/myapp.service.d
$ printf '%s\\n' '[Service]' 'ProtectSystem=full' | sudo tee /etc/systemd/system/myapp.service.d/override.conf
$ sudo systemctl daemon-reload
$ systemctl show -p ProtectSystem myapp
ProtectSystem=full

$ systemctl cat myapp
# /etc/systemd/system/myapp.service
[Unit]
Description=My App
After=network.target
</code></pre><p><a href="#/services/10">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m08/p13/s1">Read the related syllabus reference</a></p>`},"m08/core-services/s1":{markdown:`## Core concept

A service runs a background workload that other software or users depend on.

## How it works

On a systemd host, a service unit describes how to start and supervise the workload.

## Syntax and worked examples

\`\`\`bash
systemctl list-units --type=service
\`\`\`

Example output

\`\`\`text
[loaded service units]
\`\`\`

\`\`\`bash
systemctl is-active systemd-journald.service
\`\`\`

Example output

\`\`\`text
active
\`\`\`

## Troubleshoot and verify

These commands assume systemd is managing the system. Containers and other init systems may behave differently.

## Summary

A service runs a background workload that other software or users depend on.

## Review with answers

1. **Which component supervises units on a systemd host?** The systemd service manager.
2. **What should you expect from \`systemctl list-units --type=service\`?** [loaded service units]
3. **What should you check before or after trying this?** These commands assume systemd is managing the system. Containers and other init systems may behave differently.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/p1/s1)
- [Open the animated lesson and practice](#/services/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A service runs a background workload that other software or users depend on.</p>
<h3 id="theory-how-it-works">How it works</h3><p>On a systemd host, a service unit describes how to start and supervise the workload.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-units --type=service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[loaded service units]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active systemd-journald.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>active
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>These commands assume systemd is managing the system. Containers and other init systems may behave differently.</p>
<h3 id="theory-summary">Summary</h3><p>A service runs a background workload that other software or users depend on.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which component supervises units on a systemd host?</strong> The systemd service manager.</li>
<li><strong>What should you expect from <code>systemctl list-units --type=service</code>?</strong> [loaded service units]</li>
<li><strong>What should you check before or after trying this?</strong> These commands assume systemd is managing the system. Containers and other init systems may behave differently.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p1/s1">Related syllabus page</a></li>
<li><a href="#/services/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A service runs a background workload that other software or users depend on.","On a systemd host, a service unit describes how to start and supervise the workload.","These commands assume systemd is managing the system. Containers and other init systems may behave differently."],takeaway:"The systemd service manager."}},"m08/core-services/s2":{markdown:`## Core concept

systemctl status gives a readable summary of a unit. stop asks systemd to deactivate it.

## How it works

The status output shows load, active and main process information when available. is-active is useful in scripts.

## Syntax and worked examples

\`\`\`bash
systemctl status systemd-journald.service
\`\`\`

Example output

\`\`\`text
[unit status and recent logs]
\`\`\`

\`\`\`bash
systemctl is-active systemd-journald.service
\`\`\`

Example output

\`\`\`text
active
\`\`\`

## Troubleshoot and verify

Stopping a service may cause an outage. Use an isolated lab unit and verify its state after stopping.

## Summary

systemctl status gives a readable summary of a unit. stop asks systemd to deactivate it.

## Review with answers

1. **How can you check a unit's active state in a script?** Use systemctl is-active and inspect its exit status.
2. **What should you expect from \`systemctl status systemd-journald.service\`?** [unit status and recent logs]
3. **What should you check before or after trying this?** Stopping a service may cause an outage. Use an isolated lab unit and verify its state after stopping.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/p4/s1)
- [Open the animated lesson and practice](#/services/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>systemctl status gives a readable summary of a unit. stop asks systemd to deactivate it.</p>
<h3 id="theory-how-it-works">How it works</h3><p>The status output shows load, active and main process information when available. is-active is useful in scripts.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status systemd-journald.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[unit status and recent logs]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active systemd-journald.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>active
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Stopping a service may cause an outage. Use an isolated lab unit and verify its state after stopping.</p>
<h3 id="theory-summary">Summary</h3><p>systemctl status gives a readable summary of a unit. stop asks systemd to deactivate it.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How can you check a unit&#39;s active state in a script?</strong> Use systemctl is-active and inspect its exit status.</li>
<li><strong>What should you expect from <code>systemctl status systemd-journald.service</code>?</strong> [unit status and recent logs]</li>
<li><strong>What should you check before or after trying this?</strong> Stopping a service may cause an outage. Use an isolated lab unit and verify its state after stopping.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p4/s1">Related syllabus page</a></li>
<li><a href="#/services/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["systemctl status gives a readable summary of a unit. stop asks systemd to deactivate it.","The status output shows load, active and main process information when available. is-active is useful in scripts.","Stopping a service may cause an outage. Use an isolated lab unit and verify its state after stopping."],takeaway:"Use systemctl is-active and inspect its exit status."}},"m08/core-services/s3":{markdown:`## Core concept

A unit describes a resource or action that systemd manages. Targets group units for synchronization.

## How it works

list-units shows loaded units and --all also includes loaded inactive units. list-unit-files shows installed unit files and enablement state.

## Syntax and worked examples

\`\`\`bash
systemctl list-units --type=target
\`\`\`

Example output

\`\`\`text
[loaded target units]
\`\`\`

\`\`\`bash
systemctl get-default
\`\`\`

Example output

\`\`\`text
multi-user.target
\`\`\`

## Troubleshoot and verify

Use list-unit-files when a unit is installed but not currently loaded.

## Summary

A unit describes a resource or action that systemd manages. Targets group units for synchronization.

## Review with answers

1. **Which listing includes installed unit files even when they are unloaded?** Use systemctl list-unit-files.
2. **What should you expect from \`systemctl list-units --type=target\`?** [loaded target units]
3. **What should you check before or after trying this?** Use list-unit-files when a unit is installed but not currently loaded.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/interactive-services/s1)
- [Open the animated lesson and practice](#/services/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A unit describes a resource or action that systemd manages. Targets group units for synchronization.</p>
<h3 id="theory-how-it-works">How it works</h3><p>list-units shows loaded units and --all also includes loaded inactive units. list-unit-files shows installed unit files and enablement state.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-units --type=target
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[loaded target units]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl get-default
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>multi-user.target
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use list-unit-files when a unit is installed but not currently loaded.</p>
<h3 id="theory-summary">Summary</h3><p>A unit describes a resource or action that systemd manages. Targets group units for synchronization.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which listing includes installed unit files even when they are unloaded?</strong> Use systemctl list-unit-files.</li>
<li><strong>What should you expect from <code>systemctl list-units --type=target</code>?</strong> [loaded target units]</li>
<li><strong>What should you check before or after trying this?</strong> Use list-unit-files when a unit is installed but not currently loaded.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/interactive-services/s1">Related syllabus page</a></li>
<li><a href="#/services/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A unit describes a resource or action that systemd manages. Targets group units for synchronization.","list-units shows loaded units and --all also includes loaded inactive units. list-unit-files shows installed unit files and enablement state.","Use list-unit-files when a unit is installed but not currently loaded."],takeaway:"Use systemctl list-unit-files."}},"m08/core-services/s4":{markdown:`## Core concept

start activates a service and restart stops and starts it again.

## How it works

restart can interrupt clients. reload asks a supporting service to reload its own configuration.

## Syntax and worked examples

\`\`\`bash
systemctl cat demo.service
\`\`\`

Example output

\`\`\`text
[effective unit fragments]
\`\`\`

\`\`\`bash
systemctl is-active demo.service
\`\`\`

Example output

\`\`\`text
active
\`\`\`

## Troubleshoot and verify

Use only a known lab service for changes. Confirm health after a restart and check journalctl if it fails.

## Summary

start activates a service and restart stops and starts it again.

## Review with answers

1. **How does reload differ from restart?** Reload asks a supporting service to re-read configuration while restart stops and starts it.
2. **What should you expect from \`systemctl cat demo.service\`?** [effective unit fragments]
3. **What should you check before or after trying this?** Use only a known lab service for changes. Confirm health after a restart and check journalctl if it fails.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/p3/s3)
- [Open the animated lesson and practice](#/services/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>start activates a service and restart stops and starts it again.</p>
<h3 id="theory-how-it-works">How it works</h3><p>restart can interrupt clients. reload asks a supporting service to reload its own configuration.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[effective unit fragments]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>active
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use only a known lab service for changes. Confirm health after a restart and check journalctl if it fails.</p>
<h3 id="theory-summary">Summary</h3><p>start activates a service and restart stops and starts it again.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How does reload differ from restart?</strong> Reload asks a supporting service to re-read configuration while restart stops and starts it.</li>
<li><strong>What should you expect from <code>systemctl cat demo.service</code>?</strong> [effective unit fragments]</li>
<li><strong>What should you check before or after trying this?</strong> Use only a known lab service for changes. Confirm health after a restart and check journalctl if it fails.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p3/s3">Related syllabus page</a></li>
<li><a href="#/services/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["start activates a service and restart stops and starts it again.","restart can interrupt clients. reload asks a supporting service to reload its own configuration.","Use only a known lab service for changes. Confirm health after a restart and check journalctl if it fails."],takeaway:"Reload asks a supporting service to re-read configuration while restart stops and starts it."}},"m08/core-services/s5":{markdown:`## Core concept

Enabling a unit configures activation through its installation rules. Starting changes its current runtime state.

## How it works

--now with enable also starts the unit. Some units are static and designed to be pulled in by another unit.

## Syntax and worked examples

\`\`\`bash
systemctl is-enabled demo.service
\`\`\`

Example output

\`\`\`text
enabled
\`\`\`

\`\`\`bash
systemctl is-active demo.service
\`\`\`

Example output

\`\`\`text
inactive
\`\`\`

## Troubleshoot and verify

Check both states before claiming the service will start now and at boot.

## Summary

Enabling a unit configures activation through its installation rules. Starting changes its current runtime state.

## Review with answers

1. **Can a unit be enabled but inactive?** Yes. Runtime state and enablement are separate.
2. **What should you expect from \`systemctl is-enabled demo.service\`?** enabled
3. **What should you check before or after trying this?** Check both states before claiming the service will start now and at boot.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/p3/s5)
- [Open the animated lesson and practice](#/services/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Enabling a unit configures activation through its installation rules. Starting changes its current runtime state.</p>
<h3 id="theory-how-it-works">How it works</h3><p>--now with enable also starts the unit. Some units are static and designed to be pulled in by another unit.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-enabled demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>enabled
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>inactive
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check both states before claiming the service will start now and at boot.</p>
<h3 id="theory-summary">Summary</h3><p>Enabling a unit configures activation through its installation rules. Starting changes its current runtime state.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Can a unit be enabled but inactive?</strong> Yes. Runtime state and enablement are separate.</li>
<li><strong>What should you expect from <code>systemctl is-enabled demo.service</code>?</strong> enabled</li>
<li><strong>What should you check before or after trying this?</strong> Check both states before claiming the service will start now and at boot.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p3/s5">Related syllabus page</a></li>
<li><a href="#/services/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Enabling a unit configures activation through its installation rules. Starting changes its current runtime state.","--now with enable also starts the unit. Some units are static and designed to be pulled in by another unit.","Check both states before claiming the service will start now and at boot."],takeaway:"Yes. Runtime state and enablement are separate."}},"m08/core-services/s6":{markdown:`## Core concept

journalctl reads records collected by the systemd journal.

## How it works

-u selects a unit and -b selects a boot. --no-pager writes output directly instead of opening a viewer.

## Syntax and worked examples

\`\`\`bash
journalctl -u demo.service -b --no-pager
\`\`\`

Example output

\`\`\`text
[matching messages from the current boot]
\`\`\`

\`\`\`bash
journalctl -u demo.service -n 5
\`\`\`

Example output

\`\`\`text
[up to five recent matching messages]
\`\`\`

## Troubleshoot and verify

Missing lines can reflect permissions, retention or volatile storage. Check the unit name and boot selection.

## Summary

journalctl reads records collected by the systemd journal.

## Review with answers

1. **Which option limits journalctl to a particular unit?** Use -u followed by the unit name.
2. **What should you expect from \`journalctl -u demo.service -b --no-pager\`?** [matching messages from the current boot]
3. **What should you check before or after trying this?** Missing lines can reflect permissions, retention or volatile storage. Check the unit name and boot selection.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [Related syllabus page](#/practice/theory/m08/p8/s1)
- [Open the animated lesson and practice](#/services/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>journalctl reads records collected by the systemd journal.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-u selects a unit and -b selects a boot. --no-pager writes output directly instead of opening a viewer.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u demo.service -b --no-pager
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[matching messages from the current boot]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u demo.service -n 5
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[up to five recent matching messages]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Missing lines can reflect permissions, retention or volatile storage. Check the unit name and boot selection.</p>
<h3 id="theory-summary">Summary</h3><p>journalctl reads records collected by the systemd journal.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which option limits journalctl to a particular unit?</strong> Use -u followed by the unit name.</li>
<li><strong>What should you expect from <code>journalctl -u demo.service -b --no-pager</code>?</strong> [matching messages from the current boot]</li>
<li><strong>What should you check before or after trying this?</strong> Missing lines can reflect permissions, retention or volatile storage. Check the unit name and boot selection.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/journalctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p8/s1">Related syllabus page</a></li>
<li><a href="#/services/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["journalctl reads records collected by the systemd journal.","-u selects a unit and -b selects a boot. --no-pager writes output directly instead of opening a viewer.","Missing lines can reflect permissions, retention or volatile storage. Check the unit name and boot selection."],takeaway:"Use -u followed by the unit name."}},"m08/core-services/s7":{markdown:`## Core concept

A service unit is a configuration file with named sections.

## How it works

Unit describes dependencies, Service defines behavior, and Install defines enablement wiring where required.

## Syntax and worked examples

\`\`\`bash
systemctl cat demo.service
\`\`\`

Example output

\`\`\`text
[unit file and drop-ins]
\`\`\`

\`\`\`bash
systemctl show demo.service -p FragmentPath
\`\`\`

Example output

\`\`\`text
FragmentPath=/etc/systemd/system/demo.service
\`\`\`

## Troubleshoot and verify

Do not edit the package-managed file directly. Use systemctl edit for a local drop-in.

## Summary

A service unit is a configuration file with named sections.

## Review with answers

1. **Where does an administrator put a local service override?** Use a drop-in, usually managed with systemctl edit.
2. **What should you expect from \`systemctl cat demo.service\`?** [unit file and drop-ins]
3. **What should you check before or after trying this?** Do not edit the package-managed file directly. Use systemctl edit for a local drop-in.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
- [Related syllabus page](#/practice/theory/m08/p6/s2)
- [Open the animated lesson and practice](#/services/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A service unit is a configuration file with named sections.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Unit describes dependencies, Service defines behavior, and Install defines enablement wiring where required.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[unit file and drop-ins]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show demo.service -p FragmentPath
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>FragmentPath=/etc/systemd/system/demo.service
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Do not edit the package-managed file directly. Use systemctl edit for a local drop-in.</p>
<h3 id="theory-summary">Summary</h3><p>A service unit is a configuration file with named sections.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Where does an administrator put a local service override?</strong> Use a drop-in, usually managed with systemctl edit.</li>
<li><strong>What should you expect from <code>systemctl cat demo.service</code>?</strong> [unit file and drop-ins]</li>
<li><strong>What should you check before or after trying this?</strong> Do not edit the package-managed file directly. Use systemctl edit for a local drop-in.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p6/s2">Related syllabus page</a></li>
<li><a href="#/services/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A service unit is a configuration file with named sections.","Unit describes dependencies, Service defines behavior, and Install defines enablement wiring where required.","Do not edit the package-managed file directly. Use systemctl edit for a local drop-in."],takeaway:"Use a drop-in, usually managed with systemctl edit."}},"m08/core-services/s8":{markdown:`## Core concept

Restart policy says when systemd should retry a stopped service.

## How it works

Restart=on-failure covers unsuccessful exits and other failures, subject to service type and start-rate limits. RestartSec sets a delay.

## Syntax and worked examples

\`\`\`bash
systemctl show demo.service -p Restart
\`\`\`

Example output

\`\`\`text
Restart=on-failure
\`\`\`

\`\`\`bash
systemctl show demo.service -p NRestarts
\`\`\`

Example output

\`\`\`text
NRestarts=2
\`\`\`

## Troubleshoot and verify

Check the journal before changing retries. A restart loop can hide the underlying failure.

## Summary

Restart policy says when systemd should retry a stopped service.

## Review with answers

1. **What does RestartSec control?** The delay before systemd retries a service.
2. **What should you expect from \`systemctl show demo.service -p Restart\`?** Restart=on-failure
3. **What should you check before or after trying this?** Check the journal before changing retries. A restart loop can hide the underlying failure.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
- [Related syllabus page](#/practice/theory/m08/interactive-services/s2)
- [Open the animated lesson and practice](#/services/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Restart policy says when systemd should retry a stopped service.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Restart=on-failure covers unsuccessful exits and other failures, subject to service type and start-rate limits. RestartSec sets a delay.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show demo.service -p Restart
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Restart=on-failure
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show demo.service -p NRestarts
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>NRestarts=2
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check the journal before changing retries. A restart loop can hide the underlying failure.</p>
<h3 id="theory-summary">Summary</h3><p>Restart policy says when systemd should retry a stopped service.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does RestartSec control?</strong> The delay before systemd retries a service.</li>
<li><strong>What should you expect from <code>systemctl show demo.service -p Restart</code>?</strong> Restart=on-failure</li>
<li><strong>What should you check before or after trying this?</strong> Check the journal before changing retries. A restart loop can hide the underlying failure.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/interactive-services/s2">Related syllabus page</a></li>
<li><a href="#/services/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Restart policy says when systemd should retry a stopped service.","Restart=on-failure covers unsuccessful exits and other failures, subject to service type and start-rate limits. RestartSec sets a delay.","Check the journal before changing retries. A restart loop can hide the underlying failure."],takeaway:"The delay before systemd retries a service."}},"m08/core-services/s9":{markdown:`## Core concept

Dependencies pull units in and ordering controls when jobs run relative to one another.

## How it works

Wants and Requires express dependency strength. After supplies ordering when both units have jobs.

## Syntax and worked examples

\`\`\`bash
systemctl list-dependencies demo.service
\`\`\`

Example output

\`\`\`text
[dependency tree]
\`\`\`

\`\`\`bash
systemctl show demo.service -p After
\`\`\`

Example output

\`\`\`text
[ordered-after units]
\`\`\`

## Troubleshoot and verify

After alone does not start a dependency or guarantee application readiness. Verify readiness separately where needed.

## Summary

Dependencies pull units in and ordering controls when jobs run relative to one another.

## Review with answers

1. **Does After= start another unit by itself?** No. It orders jobs that are scheduled to run.
2. **What should you expect from \`systemctl list-dependencies demo.service\`?** [dependency tree]
3. **What should you check before or after trying this?** After alone does not start a dependency or guarantee application readiness. Verify readiness separately where needed.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html)
- [Related syllabus page](#/practice/theory/m08/interactive-services/s3)
- [Open the animated lesson and practice](#/services/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Dependencies pull units in and ordering controls when jobs run relative to one another.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Wants and Requires express dependency strength. After supplies ordering when both units have jobs.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-dependencies demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[dependency tree]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show demo.service -p After
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[ordered-after units]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>After alone does not start a dependency or guarantee application readiness. Verify readiness separately where needed.</p>
<h3 id="theory-summary">Summary</h3><p>Dependencies pull units in and ordering controls when jobs run relative to one another.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does After= start another unit by itself?</strong> No. It orders jobs that are scheduled to run.</li>
<li><strong>What should you expect from <code>systemctl list-dependencies demo.service</code>?</strong> [dependency tree]</li>
<li><strong>What should you check before or after trying this?</strong> After alone does not start a dependency or guarantee application readiness. Verify readiness separately where needed.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/interactive-services/s3">Related syllabus page</a></li>
<li><a href="#/services/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Dependencies pull units in and ordering controls when jobs run relative to one another.","Wants and Requires express dependency strength. After supplies ordering when both units have jobs.","After alone does not start a dependency or guarantee application readiness. Verify readiness separately where needed."],takeaway:"No. It orders jobs that are scheduled to run."}},"m08/core-services/s10":{markdown:`## Core concept

A drop-in customizes an installed unit without modifying its packaged file.

## How it works

systemctl edit opens a managed drop-in and usually reloads systemd configuration when saved. Editing files manually requires daemon-reload.

## Syntax and worked examples

\`\`\`bash
systemctl cat demo.service
\`\`\`

Example output

\`\`\`text
[base file and local override]
\`\`\`

\`\`\`bash
systemctl show demo.service -p DropInPaths
\`\`\`

Example output

\`\`\`text
DropInPaths=/etc/systemd/system/demo.service.d/override.conf
\`\`\`

## Troubleshoot and verify

Keep a rollback plan and validate syntax before restarting. A configuration reload does not restart a running service.

## Summary

A drop-in customizes an installed unit without modifying its packaged file.

## Review with answers

1. **Does daemon-reload restart a service?** No. It reloads systemd configuration and unit definitions.
2. **What should you expect from \`systemctl cat demo.service\`?** [base file and local override]
3. **What should you check before or after trying this?** Keep a rollback plan and validate syntax before restarting. A configuration reload does not restart a running service.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Related syllabus page](#/practice/theory/m08/interactive-services/s4)
- [Open the animated lesson and practice](#/services/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A drop-in customizes an installed unit without modifying its packaged file.</p>
<h3 id="theory-how-it-works">How it works</h3><p>systemctl edit opens a managed drop-in and usually reloads systemd configuration when saved. Editing files manually requires daemon-reload.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[base file and local override]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show demo.service -p DropInPaths
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>DropInPaths=/etc/systemd/system/demo.service.d/override.conf
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Keep a rollback plan and validate syntax before restarting. A configuration reload does not restart a running service.</p>
<h3 id="theory-summary">Summary</h3><p>A drop-in customizes an installed unit without modifying its packaged file.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does daemon-reload restart a service?</strong> No. It reloads systemd configuration and unit definitions.</li>
<li><strong>What should you expect from <code>systemctl cat demo.service</code>?</strong> [base file and local override]</li>
<li><strong>What should you check before or after trying this?</strong> Keep a rollback plan and validate syntax before restarting. A configuration reload does not restart a running service.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/interactive-services/s4">Related syllabus page</a></li>
<li><a href="#/services/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A drop-in customizes an installed unit without modifying its packaged file.","systemctl edit opens a managed drop-in and usually reloads systemd configuration when saved. Editing files manually requires daemon-reload.","Keep a rollback plan and validate syntax before restarting. A configuration reload does not restart a running service."],takeaway:"No. It reloads systemd configuration and unit definitions."}},"m08/core-services/s11":{markdown:`## Core concept

Check what systemd loaded, whether the unit is active and what its logs say.

## How it works

Read status first. Compare enablement with runtime state, then check the service journal.

## Syntax and worked examples

\`\`\`bash
systemctl is-active demo.service
\`\`\`

Example output

\`\`\`text
active
\`\`\`

\`\`\`bash
journalctl -u demo.service -n 3 --no-pager
\`\`\`

Example output

\`\`\`text
[up to three matching messages]
\`\`\`

## Troubleshoot and verify

An active unit can still fail its application health check. Verify what clients actually need.

## Summary

Check what systemd loaded, whether the unit is active and what its logs say.

## Review with answers

1. **What should you check beyond active state?** Confirm the service responds as its clients expect.
2. **What should you expect from \`systemctl is-active demo.service\`?** active
3. **What should you check before or after trying this?** An active unit can still fail its application health check. Verify what clients actually need.

## References

- [Official documentation](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [Related syllabus page](#/practice/theory/m08/p18/s1)
- [Open the animated lesson and practice](#/services/11)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Check what systemd loaded, whether the unit is active and what its logs say.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Read status first. Compare enablement with runtime state, then check the service journal.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active demo.service
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>active
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u demo.service -n 3 --no-pager
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[up to three matching messages]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>An active unit can still fail its application health check. Verify what clients actually need.</p>
<h3 id="theory-summary">Summary</h3><p>Check what systemd loaded, whether the unit is active and what its logs say.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What should you check beyond active state?</strong> Confirm the service responds as its clients expect.</li>
<li><strong>What should you expect from <code>systemctl is-active demo.service</code>?</strong> active</li>
<li><strong>What should you check before or after trying this?</strong> An active unit can still fail its application health check. Verify what clients actually need.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.freedesktop.org/software/systemd/man/latest/journalctl.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m08/p18/s1">Related syllabus page</a></li>
<li><a href="#/services/11">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Check what systemd loaded, whether the unit is active and what its logs say.","Read status first. Compare enablement with runtime state, then check the service journal.","An active unit can still fail its application health check. Verify what clients actually need."],takeaway:"Confirm the service responds as its clients expect."}}},s={"m05/interactive-packages/s1":{markdown:`# Repositories & trust

APT reads repositories from /etc/apt/sources.list and sources under /etc/apt/sources.list.d/. Ubuntu 24.04 uses the deb822 ubuntu.sources file by default. RHEL 9 uses DNF repositories.

APT verifies signed repository metadata and the hashes it publishes. A scoped Signed-By keyring controls whose signature can authorize a source. Review the publisher and key before trusting new repositories.

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ cat /etc/apt/sources.list.d/ubuntu.sources
Types: deb
URIs: http://archive.ubuntu.com/ubuntu/
Suites: noble noble-updates
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources > apt-trust.txt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>APT reads repositories from <code>/etc/apt/sources.list</code> and sources under <code>/etc/apt/sources.list.d/</code>. Ubuntu 24.04 uses the deb822 <code>ubuntu.sources</code> file by default. RHEL 9 uses DNF repositories.</p><p>APT verifies signed repository metadata and the hashes it publishes. A scoped <code>Signed-By</code> keyring controls whose signature can authorize a source. Review the publisher and key before trusting new repositories.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ cat /etc/apt/sources.list.d/ubuntu.sources
Types: deb
URIs: http://archive.ubuntu.com/ubuntu/
Suites: noble noble-updates
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

$ grep Signed-By /etc/apt/sources.list.d/ubuntu.sources &gt; apt-trust.txt</code></pre><p><a href="#/packages/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p12/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s2":{markdown:`# Holds & version pinning

apt-mark hold keeps a package at its installed version in routine upgrades. Use showhold to review holds and unhold after the compatibility issue is resolved.

APT preferences assign priorities to candidate versions. Inspect the selected version with apt-cache policy and document a removal date for temporary pins.

$ sudo apt-mark hold curl
curl set on hold.

$ sudo mkdir -p /etc/apt/preferences.d
$ printf '%s\\n' 'Package: curl' 'Pin: version 8.5.0-2ubuntu10' 'Pin-Priority: 900' | sudo tee /etc/apt/preferences.d/70-curl
$ apt-cache policy curl
curl:
  Installed: 8.5.0-2ubuntu10
  Candidate: 8.5.0-2ubuntu10

$ sudo apt-mark hold curl
$ sudo apt-mark unhold curl
$ apt-mark showhold`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>apt-mark hold</code> keeps a package at its installed version in routine upgrades. Use <code>showhold</code> to review holds and <code>unhold</code> after the compatibility issue is resolved.</p><p>APT preferences assign priorities to candidate versions. Inspect the selected version with <code>apt-cache policy</code> and document a removal date for temporary pins.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo apt-mark hold curl
curl set on hold.

$ sudo mkdir -p /etc/apt/preferences.d
$ printf '%s\\n' 'Package: curl' 'Pin: version 8.5.0-2ubuntu10' 'Pin-Priority: 900' | sudo tee /etc/apt/preferences.d/70-curl
$ apt-cache policy curl
curl:
  Installed: 8.5.0-2ubuntu10
  Candidate: 8.5.0-2ubuntu10

$ sudo apt-mark hold curl
$ sudo apt-mark unhold curl
$ apt-mark showhold</code></pre><p><a href="#/packages/5">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p11/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s3":{markdown:`# Patch management

Define maintenance windows that account for service restarts and rollback. On Ubuntu, unattended-upgrades can select approved security origins. Inspect configured policy and preview before changing the host.

Check pending security updates, report the expected package changes, and verify service health after the maintenance window. A dry run should leave installed versions unchanged.

$ sudo unattended-upgrade --dry-run
Packages that will be upgraded: openssl

$ apt list --upgradable > upgrade-plan.txt

$ sudo unattended-upgrade --dry-run
$ systemctl is-active nginx
active`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Define maintenance windows that account for service restarts and rollback. On Ubuntu, unattended-upgrades can select approved security origins. Inspect configured policy and preview before changing the host.</p><p>Check pending security updates, report the expected package changes, and verify service health after the maintenance window. A dry run should leave installed versions unchanged.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo unattended-upgrade --dry-run
Packages that will be upgraded: openssl

$ apt list --upgradable &gt; upgrade-plan.txt

$ sudo unattended-upgrade --dry-run
$ systemctl is-active nginx
active</code></pre><p><a href="#/packages/8">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p13/s1">Read the related syllabus reference</a></p>`},"m05/interactive-packages/s4":{markdown:`# pip & npm

Use a Python virtual environment to isolate pip dependencies from the system interpreter. pip show inspects what is already installed. Modern distro Python can protect the base environment from direct writes.

Node projects use package.json and usually commit a lockfile. Inspect locally installed versions with npm ls --depth=0; use npm ci in a build to reproduce a compatible lockfile.

$ python3 -m venv .venv

$ python3 -m pip show requests
Name: requests
Version: 2.32.3

$ npm ls --depth=0
dashboard@1.0.0
chalk@5.3.0`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Use a Python virtual environment to isolate pip dependencies from the system interpreter. <code>pip show</code> inspects what is already installed. Modern distro Python can protect the base environment from direct writes.</p><p>Node projects use <code>package.json</code> and usually commit a lockfile. Inspect locally installed versions with <code>npm ls --depth=0</code>; use <code>npm ci</code> in a build to reproduce a compatible lockfile.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ python3 -m venv .venv

$ python3 -m pip show requests
Name: requests
Version: 2.32.3

$ npm ls --depth=0
dashboard@1.0.0
chalk@5.3.0</code></pre><p><a href="#/packages/9">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m05/p8/s1">Read the related syllabus reference</a></p>`},"m05/core-packages/s1":{markdown:`## Core concept

A package contains files and metadata so software can be installed and tracked consistently.

## How it works

Package managers resolve dependencies and choose versions from configured repositories.

## Syntax and worked examples

\`\`\`bash
dpkg-query -W bash
\`\`\`

Example output

\`\`\`text
bash	5.2.21-2ubuntu4
\`\`\`

\`\`\`bash
rpm -q bash
\`\`\`

Example output

\`\`\`text
bash-5.1.8-9.el9.x86_64
\`\`\`

## Troubleshoot and verify

The first example is for Ubuntu or Debian. The second uses RPM on a RHEL-family system. Read /etc/os-release first.

## Summary

A package contains files and metadata so software can be installed and tracked consistently.

## Review with answers

1. **Which package database does dpkg-query inspect?** It reads the installed Debian package database.
2. **What should you expect from \`dpkg-query -W bash\`?** bash 5.2.21-2ubuntu4
3. **What should you check before or after trying this?** The first example is for Ubuntu or Debian. The second uses RPM on a RHEL-family system. Read /etc/os-release first.

## References

- [Official documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index)
- [Related syllabus page](#/practice/theory/m05/p1/s2)
- [Open the animated lesson and practice](#/packages/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A package contains files and metadata so software can be installed and tracked consistently.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Package managers resolve dependencies and choose versions from configured repositories.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg-query -W bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash	5.2.21-2ubuntu4
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -q bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash-5.1.8-9.el9.x86_64
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>The first example is for Ubuntu or Debian. The second uses RPM on a RHEL-family system. Read /etc/os-release first.</p>
<h3 id="theory-summary">Summary</h3><p>A package contains files and metadata so software can be installed and tracked consistently.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which package database does dpkg-query inspect?</strong> It reads the installed Debian package database.</li>
<li><strong>What should you expect from <code>dpkg-query -W bash</code>?</strong> bash 5.2.21-2ubuntu4</li>
<li><strong>What should you check before or after trying this?</strong> The first example is for Ubuntu or Debian. The second uses RPM on a RHEL-family system. Read /etc/os-release first.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p1/s2">Related syllabus page</a></li>
<li><a href="#/packages/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A package contains files and metadata so software can be installed and tracked consistently.","Package managers resolve dependencies and choose versions from configured repositories.","The first example is for Ubuntu or Debian. The second uses RPM on a RHEL-family system. Read /etc/os-release first."],takeaway:"It reads the installed Debian package database."}},"m05/core-packages/s2":{markdown:`## Core concept

Repositories publish package metadata and downloadable packages.

## How it works

APT checks signed repository metadata. DNF package and metadata signature checks depend on policy and repository settings.

## Syntax and worked examples

\`\`\`bash
apt-cache policy bash
\`\`\`

Example output

\`\`\`text
[installed and candidate versions and their sources]
\`\`\`

\`\`\`bash
dnf repolist
\`\`\`

Example output

\`\`\`text
[enabled repositories]
\`\`\`

## Troubleshoot and verify

Use trusted repositories and verify signing-key provenance. Never disable checks merely to clear a signature error.

## Summary

Repositories publish package metadata and downloadable packages.

## Review with answers

1. **What should you do when a repository signature fails verification?** Check the source, key and configuration without bypassing verification.
2. **What should you expect from \`apt-cache policy bash\`?** [installed and candidate versions and their sources]
3. **What should you check before or after trying this?** Use trusted repositories and verify signing-key provenance. Never disable checks merely to clear a signature error.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt-secure.8.en.html)
- [Related syllabus page](#/practice/theory/m05/interactive-packages/s1)
- [Open the animated lesson and practice](#/packages/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Repositories publish package metadata and downloadable packages.</p>
<h3 id="theory-how-it-works">How it works</h3><p>APT checks signed repository metadata. DNF package and metadata signature checks depend on policy and repository settings.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-cache policy bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[installed and candidate versions and their sources]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf repolist
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[enabled repositories]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use trusted repositories and verify signing-key provenance. Never disable checks merely to clear a signature error.</p>
<h3 id="theory-summary">Summary</h3><p>Repositories publish package metadata and downloadable packages.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What should you do when a repository signature fails verification?</strong> Check the source, key and configuration without bypassing verification.</li>
<li><strong>What should you expect from <code>apt-cache policy bash</code>?</strong> [installed and candidate versions and their sources]</li>
<li><strong>What should you check before or after trying this?</strong> Use trusted repositories and verify signing-key provenance. Never disable checks merely to clear a signature error.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt-secure.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/interactive-packages/s1">Related syllabus page</a></li>
<li><a href="#/packages/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Repositories publish package metadata and downloadable packages.","APT checks signed repository metadata. DNF package and metadata signature checks depend on policy and repository settings.","Use trusted repositories and verify signing-key provenance. Never disable checks merely to clear a signature error."],takeaway:"Check the source, key and configuration without bypassing verification."}},"m05/core-packages/s3":{markdown:`## Core concept

apt update refreshes package lists. apt upgrade proposes updates using those lists.

## How it works

Refreshing metadata alone does not upgrade installed programs. Use a simulation to preview transaction changes.

## Syntax and worked examples

\`\`\`bash
sudo apt update
\`\`\`

Example output

\`\`\`text
[downloads or reuses repository metadata]
\`\`\`

\`\`\`bash
apt -s upgrade
\`\`\`

Example output

\`\`\`text
[simulated upgrade plan]
\`\`\`

## Troubleshoot and verify

Check repository errors before upgrading. On RHEL-family hosts use the corresponding DNF workflow. Review production changes before applying them.

## Summary

apt update refreshes package lists. apt upgrade proposes updates using those lists.

## Review with answers

1. **Does apt update install a new application version?** No. It refreshes the repository metadata.
2. **What should you expect from \`sudo apt update\`?** [downloads or reuses repository metadata]
3. **What should you check before or after trying this?** Check repository errors before upgrading. On RHEL-family hosts use the corresponding DNF workflow. Review production changes before applying them.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt.8.en.html)
- [Related syllabus page](#/practice/theory/m05/p3/s1)
- [Open the animated lesson and practice](#/packages/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>apt update refreshes package lists. apt upgrade proposes updates using those lists.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Refreshing metadata alone does not upgrade installed programs. Use a simulation to preview transaction changes.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[downloads or reuses repository metadata]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt -s upgrade
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[simulated upgrade plan]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Check repository errors before upgrading. On RHEL-family hosts use the corresponding DNF workflow. Review production changes before applying them.</p>
<h3 id="theory-summary">Summary</h3><p>apt update refreshes package lists. apt upgrade proposes updates using those lists.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Does apt update install a new application version?</strong> No. It refreshes the repository metadata.</li>
<li><strong>What should you expect from <code>sudo apt update</code>?</strong> [downloads or reuses repository metadata]</li>
<li><strong>What should you check before or after trying this?</strong> Check repository errors before upgrading. On RHEL-family hosts use the corresponding DNF workflow. Review production changes before applying them.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p3/s1">Related syllabus page</a></li>
<li><a href="#/packages/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["apt update refreshes package lists. apt upgrade proposes updates using those lists.","Refreshing metadata alone does not upgrade installed programs. Use a simulation to preview transaction changes.","Check repository errors before upgrading. On RHEL-family hosts use the corresponding DNF workflow. Review production changes before applying them."],takeaway:"No. It refreshes the repository metadata."}},"m05/core-packages/s4":{markdown:`## Core concept

apt install adds packages and required dependencies from trusted sources.

## How it works

APT computes a transaction plan before applying it. -s previews the transaction without installing.

## Syntax and worked examples

\`\`\`bash
apt -s install tree
\`\`\`

Example output

\`\`\`text
[planned transaction]
\`\`\`

\`\`\`bash
dpkg-query -W tree
\`\`\`

Example output

\`\`\`text
tree	2.1.1-2ubuntu3
\`\`\`

## Troubleshoot and verify

Run the query after installation to check the installed version. If a package is unavailable, verify its name and the enabled repositories.

## Summary

apt install adds packages and required dependencies from trusted sources.

## Review with answers

1. **How can you preview an APT install?** Add -s to simulate the operation.
2. **What should you expect from \`apt -s install tree\`?** [planned transaction]
3. **What should you check before or after trying this?** Run the query after installation to check the installed version. If a package is unavailable, verify its name and the enabled repositories.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt.8.en.html)
- [Related syllabus page](#/practice/theory/m05/p3/s2)
- [Open the animated lesson and practice](#/packages/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>apt install adds packages and required dependencies from trusted sources.</p>
<h3 id="theory-how-it-works">How it works</h3><p>APT computes a transaction plan before applying it. -s previews the transaction without installing.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt -s install tree
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[planned transaction]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg-query -W tree
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tree	2.1.1-2ubuntu3
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Run the query after installation to check the installed version. If a package is unavailable, verify its name and the enabled repositories.</p>
<h3 id="theory-summary">Summary</h3><p>apt install adds packages and required dependencies from trusted sources.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How can you preview an APT install?</strong> Add -s to simulate the operation.</li>
<li><strong>What should you expect from <code>apt -s install tree</code>?</strong> [planned transaction]</li>
<li><strong>What should you check before or after trying this?</strong> Run the query after installation to check the installed version. If a package is unavailable, verify its name and the enabled repositories.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p3/s2">Related syllabus page</a></li>
<li><a href="#/packages/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["apt install adds packages and required dependencies from trusted sources.","APT computes a transaction plan before applying it. -s previews the transaction without installing.","Run the query after installation to check the installed version. If a package is unavailable, verify its name and the enabled repositories."],takeaway:"Add -s to simulate the operation."}},"m05/core-packages/s5":{markdown:`## Core concept

Holds and pinning control package selection.

## How it works

apt-mark hold marks a package to prevent routine changes, and APT preferences influence which version has priority.

## Syntax and worked examples

\`\`\`bash
apt-mark showhold
\`\`\`

Example output

\`\`\`text
tree
\`\`\`

\`\`\`bash
apt-cache policy tree
\`\`\`

Example output

\`\`\`text
[candidate and priority table]
\`\`\`

## Troubleshoot and verify

Document the reason and expiry for a hold. It can also delay a security update.

## Summary

Holds and pinning control package selection.

## Review with answers

1. **Why document a package hold?** It can block expected changes, including security updates.
2. **What should you expect from \`apt-mark showhold\`?** tree
3. **What should you check before or after trying this?** Document the reason and expiry for a hold. It can also delay a security update.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt-mark.8.en.html)
- [Related syllabus page](#/practice/theory/m05/interactive-packages/s2)
- [Open the animated lesson and practice](#/packages/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Holds and pinning control package selection.</p>
<h3 id="theory-how-it-works">How it works</h3><p>apt-mark hold marks a package to prevent routine changes, and APT preferences influence which version has priority.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-mark showhold
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tree
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-cache policy tree
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[candidate and priority table]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Document the reason and expiry for a hold. It can also delay a security update.</p>
<h3 id="theory-summary">Summary</h3><p>Holds and pinning control package selection.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why document a package hold?</strong> It can block expected changes, including security updates.</li>
<li><strong>What should you expect from <code>apt-mark showhold</code>?</strong> tree</li>
<li><strong>What should you check before or after trying this?</strong> Document the reason and expiry for a hold. It can also delay a security update.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt-mark.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/interactive-packages/s2">Related syllabus page</a></li>
<li><a href="#/packages/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Holds and pinning control package selection.","apt-mark hold marks a package to prevent routine changes, and APT preferences influence which version has priority.","Document the reason and expiry for a hold. It can also delay a security update."],takeaway:"It can block expected changes, including security updates."}},"m05/core-packages/s6":{markdown:`## Core concept

Remove uninstalls a package. Purge also removes tracked configuration for that package.

## How it works

APT shows dependency changes before applying the transaction. Purge does not automatically delete user data in home directories.

## Syntax and worked examples

\`\`\`bash
apt -s remove tree
\`\`\`

Example output

\`\`\`text
[simulated removal]
\`\`\`

\`\`\`bash
apt -s purge tree
\`\`\`

Example output

\`\`\`text
[simulated purge]
\`\`\`

## Troubleshoot and verify

Preview removals and back up necessary configuration first. DNF and RPM use their own removal behavior.

## Summary

Remove uninstalls a package. Purge also removes tracked configuration for that package.

## Review with answers

1. **What does purge do beyond removal?** It also removes package-managed configuration that can be purged.
2. **What should you expect from \`apt -s remove tree\`?** [simulated removal]
3. **What should you check before or after trying this?** Preview removals and back up necessary configuration first. DNF and RPM use their own removal behavior.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt.8.en.html)
- [Related syllabus page](#/practice/theory/m05/p3/s5)
- [Open the animated lesson and practice](#/packages/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Remove uninstalls a package. Purge also removes tracked configuration for that package.</p>
<h3 id="theory-how-it-works">How it works</h3><p>APT shows dependency changes before applying the transaction. Purge does not automatically delete user data in home directories.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt -s remove tree
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[simulated removal]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt -s purge tree
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[simulated purge]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Preview removals and back up necessary configuration first. DNF and RPM use their own removal behavior.</p>
<h3 id="theory-summary">Summary</h3><p>Remove uninstalls a package. Purge also removes tracked configuration for that package.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does purge do beyond removal?</strong> It also removes package-managed configuration that can be purged.</li>
<li><strong>What should you expect from <code>apt -s remove tree</code>?</strong> [simulated removal]</li>
<li><strong>What should you check before or after trying this?</strong> Preview removals and back up necessary configuration first. DNF and RPM use their own removal behavior.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p3/s5">Related syllabus page</a></li>
<li><a href="#/packages/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Remove uninstalls a package. Purge also removes tracked configuration for that package.","APT shows dependency changes before applying the transaction. Purge does not automatically delete user data in home directories.","Preview removals and back up necessary configuration first. DNF and RPM use their own removal behavior."],takeaway:"It also removes package-managed configuration that can be purged."}},"m05/core-packages/s7":{markdown:`## Core concept

DNF handles RPM packages and dependencies. rpm and dpkg work closer to the installed package databases.

## How it works

rpm -q queries an RPM package. dpkg-query -W queries a Debian package. Use APT or DNF when dependencies must be resolved.

## Syntax and worked examples

\`\`\`bash
rpm -q bash
\`\`\`

Example output

\`\`\`text
bash-5.1.8-9.el9.x86_64
\`\`\`

\`\`\`bash
dpkg-query -W bash
\`\`\`

Example output

\`\`\`text
bash	5.2.21-2ubuntu4
\`\`\`

## Troubleshoot and verify

Run the query for your distribution. A downloaded .deb is incompatible with ordinary RPM installation workflows.

## Summary

DNF handles RPM packages and dependencies. rpm and dpkg work closer to the installed package databases.

## Review with answers

1. **Which layer normally resolves dependencies on RHEL?** DNF handles dependency resolution for package transactions.
2. **What should you expect from \`rpm -q bash\`?** bash-5.1.8-9.el9.x86_64
3. **What should you check before or after trying this?** Run the query for your distribution. A downloaded .deb is incompatible with ordinary RPM installation workflows.

## References

- [Official documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index)
- [Related syllabus page](#/practice/theory/m05/p7/s1)
- [Open the animated lesson and practice](#/packages/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>DNF handles RPM packages and dependencies. rpm and dpkg work closer to the installed package databases.</p>
<h3 id="theory-how-it-works">How it works</h3><p>rpm -q queries an RPM package. dpkg-query -W queries a Debian package. Use APT or DNF when dependencies must be resolved.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -q bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash-5.1.8-9.el9.x86_64
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg-query -W bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bash	5.2.21-2ubuntu4
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Run the query for your distribution. A downloaded .deb is incompatible with ordinary RPM installation workflows.</p>
<h3 id="theory-summary">Summary</h3><p>DNF handles RPM packages and dependencies. rpm and dpkg work closer to the installed package databases.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which layer normally resolves dependencies on RHEL?</strong> DNF handles dependency resolution for package transactions.</li>
<li><strong>What should you expect from <code>rpm -q bash</code>?</strong> bash-5.1.8-9.el9.x86_64</li>
<li><strong>What should you check before or after trying this?</strong> Run the query for your distribution. A downloaded .deb is incompatible with ordinary RPM installation workflows.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p7/s1">Related syllabus page</a></li>
<li><a href="#/packages/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["DNF handles RPM packages and dependencies. rpm and dpkg work closer to the installed package databases.","rpm -q queries an RPM package. dpkg-query -W queries a Debian package. Use APT or DNF when dependencies must be resolved.","Run the query for your distribution. A downloaded .deb is incompatible with ordinary RPM installation workflows."],takeaway:"DNF handles dependency resolution for package transactions."}},"m05/core-packages/s8":{markdown:`## Core concept

Patch management applies updates on a planned schedule and verifies service health afterward.

## How it works

Review the proposed changes, test on a representative host, deploy progressively and keep a recovery path.

## Syntax and worked examples

\`\`\`bash
apt list --upgradable
\`\`\`

Example output

\`\`\`text
[upgradable packages on an APT host]
\`\`\`

\`\`\`bash
dnf updateinfo list --security
\`\`\`

Example output

\`\`\`text
[available security advisories when provided]
\`\`\`

## Troubleshoot and verify

Security update metadata varies by vendor and repository. Recheck affected processes and whether a reboot is required.

## Summary

Patch management applies updates on a planned schedule and verifies service health afterward.

## Review with answers

1. **How do you check the success of a patch deployment?** Verify the installed version and the actual application health.
2. **What should you expect from \`apt list --upgradable\`?** [upgradable packages on an APT host]
3. **What should you check before or after trying this?** Security update metadata varies by vendor and repository. Recheck affected processes and whether a reboot is required.

## References

- [Official documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index)
- [Related syllabus page](#/practice/theory/m05/interactive-packages/s3)
- [Open the animated lesson and practice](#/packages/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Patch management applies updates on a planned schedule and verifies service health afterward.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Review the proposed changes, test on a representative host, deploy progressively and keep a recovery path.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt list --upgradable
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[upgradable packages on an APT host]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf updateinfo list --security
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[available security advisories when provided]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Security update metadata varies by vendor and repository. Recheck affected processes and whether a reboot is required.</p>
<h3 id="theory-summary">Summary</h3><p>Patch management applies updates on a planned schedule and verifies service health afterward.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>How do you check the success of a patch deployment?</strong> Verify the installed version and the actual application health.</li>
<li><strong>What should you expect from <code>apt list --upgradable</code>?</strong> [upgradable packages on an APT host]</li>
<li><strong>What should you check before or after trying this?</strong> Security update metadata varies by vendor and repository. Recheck affected processes and whether a reboot is required.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_software_with_the_dnf_tool/index" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/interactive-packages/s3">Related syllabus page</a></li>
<li><a href="#/packages/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Patch management applies updates on a planned schedule and verifies service health afterward.","Review the proposed changes, test on a representative host, deploy progressively and keep a recovery path.","Security update metadata varies by vendor and repository. Recheck affected processes and whether a reboot is required."],takeaway:"Verify the installed version and the actual application health."}},"m05/core-packages/s9":{markdown:`## Core concept

pip and npm install language-specific dependencies. They complement the system package manager.

## How it works

A Python virtual environment isolates project packages. npm ci installs from a compatible lockfile for repeatable builds.

## Syntax and worked examples

\`\`\`bash
python3 -m venv .venv
\`\`\`

Example output

\`\`\`text
[virtual environment created]
\`\`\`

\`\`\`bash
npm ls --depth=0
\`\`\`

Example output

\`\`\`text
[top-level dependencies in the current project]
\`\`\`

## Troubleshoot and verify

Avoid installing project Python packages into the operating system interpreter. Review npm dependencies and commit the intended lockfile.

## Summary

pip and npm install language-specific dependencies. They complement the system package manager.

## Review with answers

1. **Why use a Python virtual environment?** It keeps project dependencies separate from the system interpreter.
2. **What should you expect from \`python3 -m venv .venv\`?** [virtual environment created]
3. **What should you check before or after trying this?** Avoid installing project Python packages into the operating system interpreter. Review npm dependencies and commit the intended lockfile.

## References

- [Official documentation](https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/)
- [Related syllabus page](#/practice/theory/m05/interactive-packages/s4)
- [Open the animated lesson and practice](#/packages/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>pip and npm install language-specific dependencies. They complement the system package manager.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A Python virtual environment isolates project packages. npm ci installs from a compatible lockfile for repeatable builds.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 -m venv .venv
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[virtual environment created]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm ls --depth=0
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[top-level dependencies in the current project]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Avoid installing project Python packages into the operating system interpreter. Review npm dependencies and commit the intended lockfile.</p>
<h3 id="theory-summary">Summary</h3><p>pip and npm install language-specific dependencies. They complement the system package manager.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why use a Python virtual environment?</strong> It keeps project dependencies separate from the system interpreter.</li>
<li><strong>What should you expect from <code>python3 -m venv .venv</code>?</strong> [virtual environment created]</li>
<li><strong>What should you check before or after trying this?</strong> Avoid installing project Python packages into the operating system interpreter. Review npm dependencies and commit the intended lockfile.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/interactive-packages/s4">Related syllabus page</a></li>
<li><a href="#/packages/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["pip and npm install language-specific dependencies. They complement the system package manager.","A Python virtual environment isolates project packages. npm ci installs from a compatible lockfile for repeatable builds.","Avoid installing project Python packages into the operating system interpreter. Review npm dependencies and commit the intended lockfile."],takeaway:"It keeps project dependencies separate from the system interpreter."}},"m05/core-packages/s10":{markdown:`## Core concept

Identify the package manager, check sources and preview the change before modifying a host.

## How it works

Use package database queries afterwards. Check that the installed software actually works.

## Syntax and worked examples

\`\`\`bash
apt-cache policy bash
\`\`\`

Example output

\`\`\`text
[APT candidate and sources]
\`\`\`

\`\`\`bash
dnf info bash
\`\`\`

Example output

\`\`\`text
[RPM package metadata on a DNF host]
\`\`\`

## Troubleshoot and verify

A healthy package database does not prove that an application is healthy. Verify the behavior the update was meant to change.

## Summary

Identify the package manager, check sources and preview the change before modifying a host.

## Review with answers

1. **What should you confirm before following package instructions?** Identify the distribution and use its configured package manager.
2. **What should you expect from \`apt-cache policy bash\`?** [APT candidate and sources]
3. **What should you check before or after trying this?** A healthy package database does not prove that an application is healthy. Verify the behavior the update was meant to change.

## References

- [Official documentation](https://manpages.debian.org/stable/apt/apt.8.en.html)
- [Related syllabus page](#/practice/theory/m05/p19/s1)
- [Open the animated lesson and practice](#/packages/10)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Identify the package manager, check sources and preview the change before modifying a host.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use package database queries afterwards. Check that the installed software actually works.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-cache policy bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[APT candidate and sources]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf info bash
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[RPM package metadata on a DNF host]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>A healthy package database does not prove that an application is healthy. Verify the behavior the update was meant to change.</p>
<h3 id="theory-summary">Summary</h3><p>Identify the package manager, check sources and preview the change before modifying a host.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What should you confirm before following package instructions?</strong> Identify the distribution and use its configured package manager.</li>
<li><strong>What should you expect from <code>apt-cache policy bash</code>?</strong> [APT candidate and sources]</li>
<li><strong>What should you check before or after trying this?</strong> A healthy package database does not prove that an application is healthy. Verify the behavior the update was meant to change.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://manpages.debian.org/stable/apt/apt.8.en.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m05/p19/s1">Related syllabus page</a></li>
<li><a href="#/packages/10">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Identify the package manager, check sources and preview the change before modifying a host.","Use package database queries afterwards. Check that the installed software actually works.","A healthy package database does not prove that an application is healthy. Verify the behavior the update was meant to change."],takeaway:"Identify the distribution and use its configured package manager."}}},r={"m06/interactive-disks/s1":{markdown:`# Disk basics & naming

sda commonly names a SCSI-style disk, including many SATA devices. vda is a common virtio-block name. NVMe devices use names such as nvme0n1.

A partition on sda is named sda1, while an NVMe namespace uses a separator such as nvme0n1p1. Names can change across boots. Read the full device tree and use stable identifiers for persistent configuration.

$ lsblk -o NAME,TYPE /dev/nvme0n1
NAME         TYPE
nvme0n1      disk
└─nvme0n1p1  part

$ lsblk -d -o NAME,TYPE /dev/vda /dev/sda
NAME  TYPE
sda   disk
vda   disk

$ lsblk -o NAME,TYPE /dev/nvme0n1p1
NAME       TYPE
nvme0n1p1  part`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>sda</code> commonly names a SCSI-style disk, including many SATA devices. <code>vda</code> is a common virtio-block name. NVMe devices use names such as <code>nvme0n1</code>.</p><p>A partition on sda is named <code>sda1</code>, while an NVMe namespace uses a separator such as <code>nvme0n1p1</code>. Names can change across boots. Read the full device tree and use stable identifiers for persistent configuration.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ lsblk -o NAME,TYPE /dev/nvme0n1
NAME         TYPE
nvme0n1      disk
└─nvme0n1p1  part

$ lsblk -d -o NAME,TYPE /dev/vda /dev/sda
NAME  TYPE
sda   disk
vda   disk

$ lsblk -o NAME,TYPE /dev/nvme0n1p1
NAME       TYPE
nvme0n1p1  part</code></pre><p><a href="#/disks/2">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p2/s1">Read the related syllabus reference</a></p>`},"m06/interactive-disks/s2":{markdown:`# MBR vs GPT

MBR stores primary entries in the first sector and permits four primary slots. An extended entry can contain logical partitions. The familiar 2 TiB addressing limit assumes 512-byte logical sectors.

GPT uses primary and backup metadata and can hold more partition entries. Confirm firmware and interoperability constraints, then inspect the current table before choosing whether to change it.

$ lsblk -d -o NAME,PTTYPE /dev/vda
NAME  PTTYPE
vda   dos

$ lsblk -d -o NAME,PTTYPE /dev/sda /dev/vda
NAME  PTTYPE
sda   gpt
vda   dos

$ sudo parted -s /dev/sdb mklabel gpt`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>MBR stores primary entries in the first sector and permits four primary slots. An extended entry can contain logical partitions. The familiar 2 TiB addressing limit assumes 512-byte logical sectors.</p><p>GPT uses primary and backup metadata and can hold more partition entries. Confirm firmware and interoperability constraints, then inspect the current table before choosing whether to change it.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ lsblk -d -o NAME,PTTYPE /dev/vda
NAME  PTTYPE
vda   dos

$ lsblk -d -o NAME,PTTYPE /dev/sda /dev/vda
NAME  PTTYPE
sda   gpt
vda   dos

$ sudo parted -s /dev/sdb mklabel gpt</code></pre><p><a href="#/disks/4">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p3/s1">Read the related syllabus reference</a></p>`},"m06/interactive-disks/s3":{markdown:`# partprobe & udev

partprobe asks the kernel to reread the partition table. It cannot make an unsafe layout change to a busy device safe. Diagnose a reread failure before continuing.

Udev processes device events and can populate links and properties asynchronously. udevadm settle waits for queued events and udevadm info shows attributes on a particular device.

$ sudo partprobe /dev/sdb

$ udevadm info --query=property --name=/dev/sdb1
DEVNAME=/dev/sdb1
DEVTYPE=partition

$ sudo partprobe /dev/sdb
$ udevadm settle`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>partprobe</code> asks the kernel to reread the partition table. It cannot make an unsafe layout change to a busy device safe. Diagnose a reread failure before continuing.</p><p>Udev processes device events and can populate links and properties asynchronously. <code>udevadm settle</code> waits for queued events and <code>udevadm info</code> shows attributes on a particular device.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo partprobe /dev/sdb

$ udevadm info --query=property --name=/dev/sdb1
DEVNAME=/dev/sdb1
DEVTYPE=partition

$ sudo partprobe /dev/sdb
$ udevadm settle</code></pre><p><a href="#/disks/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p5/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s1":{markdown:`# tmpfs & special filesystems

procfs exposes process and kernel information. sysfs exposes device and kernel objects. Neither is an ordinary disk volume.

tmpfs stores files in virtual memory and can use swap. /run is commonly a tmpfs for runtime data. A temporary mount does not persist through reboot.

$ findmnt /proc
$ findmnt /sys
TARGET  SOURCE  FSTYPE  OPTIONS
/sys    sysfs   sysfs   rw,nosuid,nodev

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch
$ findmnt /mnt/scratch
$ echo session > /mnt/scratch/session.txt
$ cat /mnt/scratch/session.txt
$ sudo umount /mnt/scratch`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p><code>procfs</code> exposes process and kernel information. <code>sysfs</code> exposes device and kernel objects. Neither is an ordinary disk volume.</p><p><code>tmpfs</code> stores files in virtual memory and can use swap. <code>/run</code> is commonly a tmpfs for runtime data. A temporary mount does not persist through reboot.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ findmnt /proc
$ findmnt /sys
TARGET  SOURCE  FSTYPE  OPTIONS
/sys    sysfs   sysfs   rw,nosuid,nodev

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch

$ sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch
$ findmnt /mnt/scratch
$ echo session &gt; /mnt/scratch/session.txt
$ cat /mnt/scratch/session.txt
$ sudo umount /mnt/scratch</code></pre><p><a href="#/filesystems/6">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p7/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s2":{markdown:`# ext4 vs XFS & inodes

Ext4 and XFS both track metadata through inodes. A file can fail to be created when no free inodes remain even if free data blocks are available.

df -i reports inode usage for mounted filesystems. Use lsblk -f to identify the filesystem type. tune2fs -l reads ext metadata and does not apply to XFS.

$ df -i /
Filesystem  Inodes   IUsed  IFree    IUse%  Mounted on
/dev/sda2   3211198  105    3211093  1%     /

$ lsblk -f /dev/sdb1
NAME  FSTYPE  FSVER  LABEL  UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS
sdb1  xfs     5      datax  1b2c4709-d2f0-423f-a8c7-51659f802001

$ sudo tune2fs -l /dev/sda2
Filesystem volume name:   rootfs
Filesystem UUID:          3f2c3510-53de-45f3-8c2f-316587d7d221
Filesystem state:         clean
Block count:              12844795
Block size:               4096`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Ext4 and XFS both track metadata through inodes. A file can fail to be created when no free inodes remain even if free data blocks are available.</p><p><code>df -i</code> reports inode usage for mounted filesystems. Use <code>lsblk -f</code> to identify the filesystem type. <code>tune2fs -l</code> reads ext metadata and does not apply to XFS.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ df -i /
Filesystem  Inodes   IUsed  IFree    IUse%  Mounted on
/dev/sda2   3211198  105    3211093  1%     /

$ lsblk -f /dev/sdb1
NAME  FSTYPE  FSVER  LABEL  UUID                                  FSAVAIL  FSUSE%  MOUNTPOINTS
sdb1  xfs     5      datax  1b2c4709-d2f0-423f-a8c7-51659f802001

$ sudo tune2fs -l /dev/sda2
Filesystem volume name:   rootfs
Filesystem UUID:          3f2c3510-53de-45f3-8c2f-316587d7d221
Filesystem state:         clean
Block count:              12844795
Block size:               4096</code></pre><p><a href="#/filesystems/7">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p6/s1">Read the related syllabus reference</a></p>`},"m06/interactive-filesystems/s3":{markdown:`# Resize: resize2fs & xfs_growfs

Verify the device is already larger before growing its filesystem. resize2fs operates on an ext filesystem’s device; ext4 can often grow mounted. Shrinking ext4 is an offline operation with separate checks.

Use xfs_growfs on a mounted XFS filesystem. XFS does not support shrinking. Compare the device size and the mounted size after growth.

$ sudo resize2fs /dev/sdb1
The filesystem on /dev/sdb1 is now 5242619 (4k) blocks long.

$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ sudo xfs_growfs /mnt/data
data blocks changed from 1048576 to 5242619

$ sudo resize2fs /dev/sdb1
$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ df -h /mnt/data
Filesystem  Size  Used  Avail  Use%  Mounted on
/dev/sdb1   20G   16M   19G    1%    /mnt/data`,headings:[{depth:2,id:"worked-examples",label:"Worked examples"}],html:`<p>Verify the device is already larger before growing its filesystem. <code>resize2fs</code> operates on an ext filesystem’s device; ext4 can often grow mounted. Shrinking ext4 is an offline operation with separate checks.</p><p>Use <code>xfs_growfs</code> on a mounted XFS filesystem. XFS does not support shrinking. Compare the device size and the mounted size after growth.</p><h2 id="worked-examples">Worked examples</h2><pre><code>$ sudo resize2fs /dev/sdb1
The filesystem on /dev/sdb1 is now 5242619 (4k) blocks long.

$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ sudo xfs_growfs /mnt/data
data blocks changed from 1048576 to 5242619

$ sudo resize2fs /dev/sdb1
$ sudo mkdir -p /mnt/data
$ sudo mount /dev/sdb1 /mnt/data
$ df -h /mnt/data
Filesystem  Size  Used  Avail  Use%  Mounted on
/dev/sdb1   20G   16M   19G    1%    /mnt/data</code></pre><p><a href="#/filesystems/14">Open the animated lesson and practice</a></p><p><a href="#/practice/theory/m06/p6/s3">Read the related syllabus reference</a></p>`},"m06/core-disks/s1":{markdown:`## Core concept

A block device stores data in addressable blocks. A partition divides a disk into regions.

## How it works

A filesystem organizes files within a device or partition. Mounting attaches that filesystem to a directory.

## Syntax and worked examples

\`\`\`bash
lsblk -o NAME,TYPE
\`\`\`

Example output

\`\`\`text
[disks with their partition tree]
\`\`\`

\`\`\`bash
findmnt -n -o TARGET /
\`\`\`

Example output

\`\`\`text
/
\`\`\`

## Troubleshoot and verify

Start with read-only inspection. Never guess a device name before a command that writes to disk.

## Summary

A block device stores data in addressable blocks. A partition divides a disk into regions.

## Review with answers

1. **What connects a filesystem to the visible path tree?** A mount attaches it at a directory.
2. **What should you expect from \`lsblk -o NAME,TYPE\`?** [disks with their partition tree]
3. **What should you check before or after trying this?** Start with read-only inspection. Never guess a device name before a command that writes to disk.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/lsblk.8.html)
- [Related syllabus page](#/practice/theory/m06/p1/s1)
- [Open the animated lesson and practice](#/disks/1)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>A block device stores data in addressable blocks. A partition divides a disk into regions.</p>
<h3 id="theory-how-it-works">How it works</h3><p>A filesystem organizes files within a device or partition. Mounting attaches that filesystem to a directory.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,TYPE
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[disks with their partition tree]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -n -o TARGET /
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Start with read-only inspection. Never guess a device name before a command that writes to disk.</p>
<h3 id="theory-summary">Summary</h3><p>A block device stores data in addressable blocks. A partition divides a disk into regions.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What connects a filesystem to the visible path tree?</strong> A mount attaches it at a directory.</li>
<li><strong>What should you expect from <code>lsblk -o NAME,TYPE</code>?</strong> [disks with their partition tree]</li>
<li><strong>What should you check before or after trying this?</strong> Start with read-only inspection. Never guess a device name before a command that writes to disk.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/lsblk.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p1/s1">Related syllabus page</a></li>
<li><a href="#/disks/1">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["A block device stores data in addressable blocks. A partition divides a disk into regions.","A filesystem organizes files within a device or partition. Mounting attaches that filesystem to a directory.","Start with read-only inspection. Never guess a device name before a command that writes to disk."],takeaway:"A mount attaches it at a directory."}},"m06/core-disks/s2":{markdown:`## Core concept

Linux assigns different device names to storage types.

## How it works

SATA and virtual disks can appear as sda or vda. NVMe commonly uses nvme0n1, with p before the partition number.

## Syntax and worked examples

\`\`\`bash
lsblk -o NAME,TYPE,MODEL
\`\`\`

Example output

\`\`\`text
[device names, types and models]
\`\`\`

\`\`\`bash
lsblk -o NAME,SERIAL
\`\`\`

Example output

\`\`\`text
[device names and available serial numbers]
\`\`\`

## Troubleshoot and verify

Names can change after a reboot or attachment. Match stable identity, capacity and mount state before editing partitions.

## Summary

Linux assigns different device names to storage types.

## Review with answers

1. **Why use model or serial along with a device name?** A kernel-assigned device name can change.
2. **What should you expect from \`lsblk -o NAME,TYPE,MODEL\`?** [device names, types and models]
3. **What should you check before or after trying this?** Names can change after a reboot or attachment. Match stable identity, capacity and mount state before editing partitions.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/lsblk.8.html)
- [Related syllabus page](#/practice/theory/m06/interactive-disks/s1)
- [Open the animated lesson and practice](#/disks/2)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Linux assigns different device names to storage types.</p>
<h3 id="theory-how-it-works">How it works</h3><p>SATA and virtual disks can appear as sda or vda. NVMe commonly uses nvme0n1, with p before the partition number.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,TYPE,MODEL
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[device names, types and models]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,SERIAL
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[device names and available serial numbers]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Names can change after a reboot or attachment. Match stable identity, capacity and mount state before editing partitions.</p>
<h3 id="theory-summary">Summary</h3><p>Linux assigns different device names to storage types.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why use model or serial along with a device name?</strong> A kernel-assigned device name can change.</li>
<li><strong>What should you expect from <code>lsblk -o NAME,TYPE,MODEL</code>?</strong> [device names, types and models]</li>
<li><strong>What should you check before or after trying this?</strong> Names can change after a reboot or attachment. Match stable identity, capacity and mount state before editing partitions.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/lsblk.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/interactive-disks/s1">Related syllabus page</a></li>
<li><a href="#/disks/2">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Linux assigns different device names to storage types.","SATA and virtual disks can appear as sda or vda. NVMe commonly uses nvme0n1, with p before the partition number.","Names can change after a reboot or attachment. Match stable identity, capacity and mount state before editing partitions."],takeaway:"A kernel-assigned device name can change."}},"m06/core-disks/s3":{markdown:`## Core concept

lsblk shows block devices and their relationships.

## How it works

Use -o to name columns explicitly. -f is a shortcut for filesystem-related columns.

## Syntax and worked examples

\`\`\`bash
lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS
\`\`\`

Example output

\`\`\`text
[tree with device capacity and mount points]
\`\`\`

\`\`\`bash
lsblk -f
\`\`\`

Example output

\`\`\`text
[filesystem type, labels, UUIDs and mount points]
\`\`\`

## Troubleshoot and verify

If a newly attached device is missing, wait for device events or use udevadm settle before querying again.

## Summary

lsblk shows block devices and their relationships.

## Review with answers

1. **Which lsblk option selects displayed columns?** Use -o with a comma-separated column list.
2. **What should you expect from \`lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS\`?** [tree with device capacity and mount points]
3. **What should you check before or after trying this?** If a newly attached device is missing, wait for device events or use udevadm settle before querying again.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/lsblk.8.html)
- [Related syllabus page](#/practice/theory/m06/p2/s1)
- [Open the animated lesson and practice](#/disks/3)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>lsblk shows block devices and their relationships.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use -o to name columns explicitly. -f is a shortcut for filesystem-related columns.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[tree with device capacity and mount points]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[filesystem type, labels, UUIDs and mount points]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>If a newly attached device is missing, wait for device events or use udevadm settle before querying again.</p>
<h3 id="theory-summary">Summary</h3><p>lsblk shows block devices and their relationships.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which lsblk option selects displayed columns?</strong> Use -o with a comma-separated column list.</li>
<li><strong>What should you expect from <code>lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS</code>?</strong> [tree with device capacity and mount points]</li>
<li><strong>What should you check before or after trying this?</strong> If a newly attached device is missing, wait for device events or use udevadm settle before querying again.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/lsblk.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p2/s1">Related syllabus page</a></li>
<li><a href="#/disks/3">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["lsblk shows block devices and their relationships.","Use -o to name columns explicitly. -f is a shortcut for filesystem-related columns.","If a newly attached device is missing, wait for device events or use udevadm settle before querying again."],takeaway:"Use -o with a comma-separated column list."}},"m06/core-disks/s4":{markdown:`## Core concept

MBR and GPT describe where partitions begin and end.

## How it works

GPT keeps a backup table and has space for more partitions. MBR has four primary entries, with an extended partition possible.

## Syntax and worked examples

\`\`\`bash
lsblk -o NAME,PTTYPE,TYPE
\`\`\`

Example output

\`\`\`text
[disk and partition table types]
\`\`\`

\`\`\`bash
sudo fdisk -l /dev/vdb
\`\`\`

Example output

\`\`\`text
[read-only partition listing for the lab disk]
\`\`\`

## Troubleshoot and verify

Replacing a partition table can cause data loss. Inspect in a disposable VM and use a disk reserved for the lab.

## Summary

MBR and GPT describe where partitions begin and end.

## Review with answers

1. **Why is replacing a partition table dangerous?** It can remove or change the map that identifies usable partitions.
2. **What should you expect from \`lsblk -o NAME,PTTYPE,TYPE\`?** [disk and partition table types]
3. **What should you check before or after trying this?** Replacing a partition table can cause data loss. Inspect in a disposable VM and use a disk reserved for the lab.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/fdisk.8.html)
- [Related syllabus page](#/practice/theory/m06/interactive-disks/s2)
- [Open the animated lesson and practice](#/disks/4)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>MBR and GPT describe where partitions begin and end.</p>
<h3 id="theory-how-it-works">How it works</h3><p>GPT keeps a backup table and has space for more partitions. MBR has four primary entries, with an extended partition possible.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,PTTYPE,TYPE
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[disk and partition table types]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk -l /dev/vdb
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[read-only partition listing for the lab disk]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Replacing a partition table can cause data loss. Inspect in a disposable VM and use a disk reserved for the lab.</p>
<h3 id="theory-summary">Summary</h3><p>MBR and GPT describe where partitions begin and end.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why is replacing a partition table dangerous?</strong> It can remove or change the map that identifies usable partitions.</li>
<li><strong>What should you expect from <code>lsblk -o NAME,PTTYPE,TYPE</code>?</strong> [disk and partition table types]</li>
<li><strong>What should you check before or after trying this?</strong> Replacing a partition table can cause data loss. Inspect in a disposable VM and use a disk reserved for the lab.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/fdisk.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/interactive-disks/s2">Related syllabus page</a></li>
<li><a href="#/disks/4">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["MBR and GPT describe where partitions begin and end.","GPT keeps a backup table and has space for more partitions. MBR has four primary entries, with an extended partition possible.","Replacing a partition table can cause data loss. Inspect in a disposable VM and use a disk reserved for the lab."],takeaway:"It can remove or change the map that identifies usable partitions."}},"m06/core-disks/s5":{markdown:`## Core concept

fdisk inspects and edits disk partition tables.

## How it works

-l lists the table. In interactive editing, p prints, q exits without writing and w writes changes.

## Syntax and worked examples

\`\`\`bash
sudo fdisk -l /dev/vdb
\`\`\`

Example output

\`\`\`text
[read-only table summary]
\`\`\`

\`\`\`bash
sudo fdisk /dev/vdb
\`\`\`

Example output

\`\`\`text
[interactive editor]
\`\`\`

## Troubleshoot and verify

Use only the verified disposable disk. During inspection, exit with q. Writing the wrong table can make data inaccessible.

## Summary

fdisk inspects and edits disk partition tables.

## Review with answers

1. **Which fdisk command exits without writing proposed changes?** Use q in the interactive editor.
2. **What should you expect from \`sudo fdisk -l /dev/vdb\`?** [read-only table summary]
3. **What should you check before or after trying this?** Use only the verified disposable disk. During inspection, exit with q. Writing the wrong table can make data inaccessible.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/fdisk.8.html)
- [Related syllabus page](#/practice/theory/m06/p4/s2)
- [Open the animated lesson and practice](#/disks/5)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>fdisk inspects and edits disk partition tables.</p>
<h3 id="theory-how-it-works">How it works</h3><p>-l lists the table. In interactive editing, p prints, q exits without writing and w writes changes.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk -l /dev/vdb
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[read-only table summary]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk /dev/vdb
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[interactive editor]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Use only the verified disposable disk. During inspection, exit with q. Writing the wrong table can make data inaccessible.</p>
<h3 id="theory-summary">Summary</h3><p>fdisk inspects and edits disk partition tables.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which fdisk command exits without writing proposed changes?</strong> Use q in the interactive editor.</li>
<li><strong>What should you expect from <code>sudo fdisk -l /dev/vdb</code>?</strong> [read-only table summary]</li>
<li><strong>What should you check before or after trying this?</strong> Use only the verified disposable disk. During inspection, exit with q. Writing the wrong table can make data inaccessible.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/fdisk.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p4/s2">Related syllabus page</a></li>
<li><a href="#/disks/5">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["fdisk inspects and edits disk partition tables.","-l lists the table. In interactive editing, p prints, q exits without writing and w writes changes.","Use only the verified disposable disk. During inspection, exit with q. Writing the wrong table can make data inaccessible."],takeaway:"Use q in the interactive editor."}},"m06/core-disks/s6":{markdown:`## Core concept

parted can inspect and edit partition tables on several devices and label types.

## How it works

print displays the table and unit MiB changes the displayed units. Modifying commands can write changes immediately.

## Syntax and worked examples

\`\`\`bash
sudo parted /dev/vdb print
\`\`\`

Example output

\`\`\`text
[read-only table summary]
\`\`\`

\`\`\`bash
sudo parted /dev/vdb unit MiB print
\`\`\`

Example output

\`\`\`text
[table using MiB]
\`\`\`

## Troubleshoot and verify

Confirm the selected device and mount state first. Creating a label overwrites partition table information. Practise on a lab disk.

## Summary

parted can inspect and edit partition tables on several devices and label types.

## Review with answers

1. **Why inspect a disk before running a modifying parted command?** Some modifications apply immediately to the selected device.
2. **What should you expect from \`sudo parted /dev/vdb print\`?** [read-only table summary]
3. **What should you check before or after trying this?** Confirm the selected device and mount state first. Creating a label overwrites partition table information. Practise on a lab disk.

## References

- [Official documentation](https://www.gnu.org/software/parted/manual/parted.html)
- [Related syllabus page](#/practice/theory/m06/p5/s1)
- [Open the animated lesson and practice](#/disks/6)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>parted can inspect and edit partition tables on several devices and label types.</p>
<h3 id="theory-how-it-works">How it works</h3><p>print displays the table and unit MiB changes the displayed units. Modifying commands can write changes immediately.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo parted /dev/vdb print
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[read-only table summary]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo parted /dev/vdb unit MiB print
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[table using MiB]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Confirm the selected device and mount state first. Creating a label overwrites partition table information. Practise on a lab disk.</p>
<h3 id="theory-summary">Summary</h3><p>parted can inspect and edit partition tables on several devices and label types.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Why inspect a disk before running a modifying parted command?</strong> Some modifications apply immediately to the selected device.</li>
<li><strong>What should you expect from <code>sudo parted /dev/vdb print</code>?</strong> [read-only table summary]</li>
<li><strong>What should you check before or after trying this?</strong> Confirm the selected device and mount state first. Creating a label overwrites partition table information. Practise on a lab disk.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://www.gnu.org/software/parted/manual/parted.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p5/s1">Related syllabus page</a></li>
<li><a href="#/disks/6">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["parted can inspect and edit partition tables on several devices and label types.","print displays the table and unit MiB changes the displayed units. Modifying commands can write changes immediately.","Confirm the selected device and mount state first. Creating a label overwrites partition table information. Practise on a lab disk."],takeaway:"Some modifications apply immediately to the selected device."}},"m06/core-disks/s7":{markdown:`## Core concept

After editing a live table, the kernel and userspace need to see the new partition layout.

## How it works

partprobe informs the kernel of table changes. udev processes device events and may create new symlinks.

## Syntax and worked examples

\`\`\`bash
sudo partprobe /dev/vdb
\`\`\`

Example output

\`\`\`text
[usually silent on success]
\`\`\`

\`\`\`bash
lsblk -o NAME,TYPE /dev/vdb
\`\`\`

Example output

\`\`\`text
[current lab disk and child partitions]
\`\`\`

## Troubleshoot and verify

Busy partitions can prevent rereading. Do not force changes on a mounted production disk. Verify the actual kernel view afterwards.

## Summary

After editing a live table, the kernel and userspace need to see the new partition layout.

## Review with answers

1. **What does partprobe ask the kernel to do?** It informs the kernel of changes to the partition table.
2. **What should you expect from \`sudo partprobe /dev/vdb\`?** [usually silent on success]
3. **What should you check before or after trying this?** Busy partitions can prevent rereading. Do not force changes on a mounted production disk. Verify the actual kernel view afterwards.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/partprobe.8.html)
- [Related syllabus page](#/practice/theory/m06/interactive-disks/s3)
- [Open the animated lesson and practice](#/disks/7)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>After editing a live table, the kernel and userspace need to see the new partition layout.</p>
<h3 id="theory-how-it-works">How it works</h3><p>partprobe informs the kernel of table changes. udev processes device events and may create new symlinks.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo partprobe /dev/vdb
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[usually silent on success]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,TYPE /dev/vdb
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[current lab disk and child partitions]
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Busy partitions can prevent rereading. Do not force changes on a mounted production disk. Verify the actual kernel view afterwards.</p>
<h3 id="theory-summary">Summary</h3><p>After editing a live table, the kernel and userspace need to see the new partition layout.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>What does partprobe ask the kernel to do?</strong> It informs the kernel of changes to the partition table.</li>
<li><strong>What should you expect from <code>sudo partprobe /dev/vdb</code>?</strong> [usually silent on success]</li>
<li><strong>What should you check before or after trying this?</strong> Busy partitions can prevent rereading. Do not force changes on a mounted production disk. Verify the actual kernel view afterwards.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/partprobe.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/interactive-disks/s3">Related syllabus page</a></li>
<li><a href="#/disks/7">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["After editing a live table, the kernel and userspace need to see the new partition layout.","partprobe informs the kernel of table changes. udev processes device events and may create new symlinks.","Busy partitions can prevent rereading. Do not force changes on a mounted production disk. Verify the actual kernel view afterwards."],takeaway:"It informs the kernel of changes to the partition table."}},"m06/core-disks/s8":{markdown:`## Core concept

blkid identifies signatures such as filesystem type, UUID and label.

## How it works

An explicit device selects one target. -o value shows only tag values and -s selects a tag.

## Syntax and worked examples

\`\`\`bash
sudo blkid /dev/vdb1
\`\`\`

Example output

\`\`\`text
/dev/vdb1: LABEL="training" TYPE="ext4"
\`\`\`

\`\`\`bash
sudo blkid -s TYPE -o value /dev/vdb1
\`\`\`

Example output

\`\`\`text
ext4
\`\`\`

## Troubleshoot and verify

A partition can exist without a filesystem signature. Confirm freshness and privileges before treating missing output as proof the partition is blank.

## Summary

blkid identifies signatures such as filesystem type, UUID and label.

## Review with answers

1. **Which blkid option selects one metadata tag?** Use -s with a tag such as TYPE or UUID.
2. **What should you expect from \`sudo blkid /dev/vdb1\`?** /dev/vdb1: LABEL="training" TYPE="ext4"
3. **What should you check before or after trying this?** A partition can exist without a filesystem signature. Confirm freshness and privileges before treating missing output as proof the partition is blank.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/blkid.8.html)
- [Related syllabus page](#/practice/theory/m06/p2/s2)
- [Open the animated lesson and practice](#/disks/8)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>blkid identifies signatures such as filesystem type, UUID and label.</p>
<h3 id="theory-how-it-works">How it works</h3><p>An explicit device selects one target. -o value shows only tag values and -s selects a tag.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo blkid /dev/vdb1
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/dev/vdb1: LABEL=&quot;training&quot; TYPE=&quot;ext4&quot;
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo blkid -s TYPE -o value /dev/vdb1
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ext4
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>A partition can exist without a filesystem signature. Confirm freshness and privileges before treating missing output as proof the partition is blank.</p>
<h3 id="theory-summary">Summary</h3><p>blkid identifies signatures such as filesystem type, UUID and label.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which blkid option selects one metadata tag?</strong> Use -s with a tag such as TYPE or UUID.</li>
<li><strong>What should you expect from <code>sudo blkid /dev/vdb1</code>?</strong> /dev/vdb1: LABEL=&quot;training&quot; TYPE=&quot;ext4&quot;</li>
<li><strong>What should you check before or after trying this?</strong> A partition can exist without a filesystem signature. Confirm freshness and privileges before treating missing output as proof the partition is blank.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/blkid.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p2/s2">Related syllabus page</a></li>
<li><a href="#/disks/8">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["blkid identifies signatures such as filesystem type, UUID and label.","An explicit device selects one target. -o value shows only tag values and -s selects a tag.","A partition can exist without a filesystem signature. Confirm freshness and privileges before treating missing output as proof the partition is blank."],takeaway:"Use -s with a tag such as TYPE or UUID."}},"m06/core-disks/s9":{markdown:`## Core concept

Follow the storage stack from disk to partition to filesystem and mount point.

## How it works

Use lsblk for the tree, blkid for signatures and findmnt for the live mount record.

## Syntax and worked examples

\`\`\`bash
lsblk -o NAME,TYPE,FSTYPE
\`\`\`

Example output

\`\`\`text
[device tree and filesystem types]
\`\`\`

\`\`\`bash
findmnt -n -o SOURCE,TARGET /
\`\`\`

Example output

\`\`\`text
/dev/vda2 /
\`\`\`

## Troubleshoot and verify

Keep inventory commands separate from operations that write. Verify the exact target and backup before changing a disk.

## Summary

Follow the storage stack from disk to partition to filesystem and mount point.

## Review with answers

1. **Which tool shows where a filesystem is currently mounted?** Use findmnt to inspect mount information.
2. **What should you expect from \`lsblk -o NAME,TYPE,FSTYPE\`?** [device tree and filesystem types]
3. **What should you check before or after trying this?** Keep inventory commands separate from operations that write. Verify the exact target and backup before changing a disk.

## References

- [Official documentation](https://man7.org/linux/man-pages/man8/findmnt.8.html)
- [Related syllabus page](#/practice/theory/m06/p19/s1)
- [Open the animated lesson and practice](#/disks/9)
`,html:`<h3 id="theory-core-concept">Core concept</h3><p>Follow the storage stack from disk to partition to filesystem and mount point.</p>
<h3 id="theory-how-it-works">How it works</h3><p>Use lsblk for the tree, blkid for signatures and findmnt for the live mount record.</p>
<h3 id="theory-syntax-and-worked-examples">Syntax and worked examples</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,TYPE,FSTYPE
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[device tree and filesystem types]
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -n -o SOURCE,TARGET /
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/dev/vda2 /
</code></pre></figure>
<h3 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h3><p>Keep inventory commands separate from operations that write. Verify the exact target and backup before changing a disk.</p>
<h3 id="theory-summary">Summary</h3><p>Follow the storage stack from disk to partition to filesystem and mount point.</p>
<h3 id="theory-review-with-answers">Review with answers</h3><ol>
<li><strong>Which tool shows where a filesystem is currently mounted?</strong> Use findmnt to inspect mount information.</li>
<li><strong>What should you expect from <code>lsblk -o NAME,TYPE,FSTYPE</code>?</strong> [device tree and filesystem types]</li>
<li><strong>What should you check before or after trying this?</strong> Keep inventory commands separate from operations that write. Verify the exact target and backup before changing a disk.</li>
</ol>
<h3 id="theory-references">References</h3><ul>
<li><a href="https://man7.org/linux/man-pages/man8/findmnt.8.html" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
<li><a href="#/practice/theory/m06/p19/s1">Related syllabus page</a></li>
<li><a href="#/disks/9">Open the animated lesson and practice</a></li>
</ul>
`,headings:[{id:"theory-core-concept",label:"Core concept",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-worked-examples",label:"Syntax and worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-with-answers",label:"Review with answers",depth:2},{id:"theory-references",label:"References",depth:2}],notes:{keyNotes:["Follow the storage stack from disk to partition to filesystem and mount point.","Use lsblk for the tree, blkid for signatures and findmnt for the live mount record.","Keep inventory commands separate from operations that write. Verify the exact target and backup before changing a disk."],takeaway:"Use findmnt to inspect mount information."}}},i={m02:e,m01:t,m03:n,m04:a,m08:o,m05:s,m06:r};export{i as default,t as m01,e as m02,n as m03,a as m04,s as m05,r as m06,o as m08};

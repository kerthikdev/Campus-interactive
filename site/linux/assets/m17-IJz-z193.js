const e={"m17/p1/s1":{markdown:`# Linux at a glance

## What it is

A Linux system combines the Linux kernel with user-space utilities. Identify the kernel before diagnosing a driver or reporting a system problem.

## How it works

The shell starts uname, which reads information from the running kernel. The release identifies the running build.

## Syntax and options

Use -s for the kernel name and -r for the release. The release varies by host.

## Worked examples

\`\`\`bash
uname -s
\`\`\`

Example output

\`\`\`text
Linux
\`\`\`

\`\`\`bash
uname -r
\`\`\`

Example output

\`\`\`text
6.8.0-52-generic
\`\`\`

## Troubleshoot and verify

If a command is missing, check its spelling and PATH. Confirm the distribution separately with /etc/os-release.

## Summary

The shell starts uname, which reads information from the running kernel.

## Review questions

1. **What does uname -r report?** The running kernel release.
2. **Where do distribution details live?** /etc/os-release.
3. **Why might installed and running releases differ?** An update can install a kernel before the machine boots into it.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/uname.1.html)

- [Open the animated lesson and practice](#/basics/1)
`,html:`<h3 id="theory-linux-at-a-glance">Linux at a glance</h3><h4 id="theory-what-it-is">What it is</h4><p>A Linux system combines the Linux kernel with user-space utilities. Identify the kernel before diagnosing a driver or reporting a system problem.</p>
<h4 id="theory-how-it-works">How it works</h4><p>The shell starts uname, which reads information from the running kernel. The release identifies the running build.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>Use -s for the kernel name and -r for the release. The release varies by host.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>uname -s
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Linux
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>uname -r
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>6.8.0-52-generic
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If a command is missing, check its spelling and PATH. Confirm the distribution separately with /etc/os-release.</p>
<h4 id="theory-summary">Summary</h4><p>The shell starts uname, which reads information from the running kernel.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What does uname -r report?</strong> The running kernel release.</li>
<li><strong>Where do distribution details live?</strong> /etc/os-release.</li>
<li><strong>Why might installed and running releases differ?</strong> An update can install a kernel before the machine boots into it.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/uname.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/1">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-linux-at-a-glance",label:"Linux at a glance",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p2/s1":{markdown:`# The kernel runs the hardware

## What it is

The kernel manages hardware, runs processes and accounts for memory. Read resource figures before deciding what a host can handle.

## How it works

Scheduling divides CPU time among runnable tasks. The kernel can reclaim some cached memory for applications.

## Syntax and options

nproc reports the processing units available to the calling process. free -h uses human-readable units.

## Worked examples

\`\`\`bash
nproc
\`\`\`

Example output

\`\`\`text
4
\`\`\`

\`\`\`bash
free -h
\`\`\`

Example output

\`\`\`text
               total        used        free      shared  buff/cache   available
Mem:           7.7Gi       1.3Gi       3.9Gi        82Mi       2.8Gi       6.4Gi
\`\`\`

## Troubleshoot and verify

Compare available memory across samples. CPU affinity or quotas can affect nproc results even on the same physical host.

## Summary

Scheduling divides CPU time among runnable tasks.

## Review questions

1. **Which memory field estimates room for new apps?** Available.
2. **What does -h change?** How sizes display.
3. **Can a process see fewer CPUs than the host has?** Yes.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/free.1.html)

- [Open the animated lesson and practice](#/basics/2)
`,html:`<h3 id="theory-the-kernel-runs-the-hardware">The kernel runs the hardware</h3><h4 id="theory-what-it-is">What it is</h4><p>The kernel manages hardware, runs processes and accounts for memory. Read resource figures before deciding what a host can handle.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Scheduling divides CPU time among runnable tasks. The kernel can reclaim some cached memory for applications.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>nproc reports the processing units available to the calling process. free -h uses human-readable units.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nproc
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>4
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>free -h
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>               total        used        free      shared  buff/cache   available
Mem:           7.7Gi       1.3Gi       3.9Gi        82Mi       2.8Gi       6.4Gi
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Compare available memory across samples. CPU affinity or quotas can affect nproc results even on the same physical host.</p>
<h4 id="theory-summary">Summary</h4><p>Scheduling divides CPU time among runnable tasks.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which memory field estimates room for new apps?</strong> Available.</li>
<li><strong>What does -h change?</strong> How sizes display.</li>
<li><strong>Can a process see fewer CPUs than the host has?</strong> Yes.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/free.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/2">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-the-kernel-runs-the-hardware",label:"The kernel runs the hardware",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p3/s1":{markdown:`# The shell is your interpreter

## What it is

A shell interprets commands. It can run its own builtins or start external programs.

## How it works

Bash parses words, applies expansions and looks up a command. PATH lists directories to search for external programs.

## Syntax and options

type explains what a name resolves to. command -v shows how the shell would locate it.

## Worked examples

\`\`\`bash
type cd
\`\`\`

Example output

\`\`\`text
cd is a shell builtin
\`\`\`

\`\`\`bash
command -v ls
\`\`\`

Example output

\`\`\`text
/usr/bin/ls
\`\`\`

## Troubleshoot and verify

Check command -v and spelling when Bash reports command not found. Check type before assuming a name is an executable.

## Summary

Bash parses words, applies expansions and looks up a command.

## Review questions

1. **Why can cd change the current shell?** It is a builtin.
2. **What orders the directory search?** PATH.
3. **What connects a command’s output to another command?** A pipe.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/basics/3)
`,html:`<h3 id="theory-the-shell-is-your-interpreter">The shell is your interpreter</h3><h4 id="theory-what-it-is">What it is</h4><p>A shell interprets commands. It can run its own builtins or start external programs.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Bash parses words, applies expansions and looks up a command. PATH lists directories to search for external programs.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>type explains what a name resolves to. command -v shows how the shell would locate it.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>type cd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd is a shell builtin
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v ls
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/usr/bin/ls
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Check command -v and spelling when Bash reports command not found. Check type before assuming a name is an executable.</p>
<h4 id="theory-summary">Summary</h4><p>Bash parses words, applies expansions and looks up a command.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Why can cd change the current shell?</strong> It is a builtin.</li>
<li><strong>What orders the directory search?</strong> PATH.</li>
<li><strong>What connects a command’s output to another command?</strong> A pipe.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/3">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-the-shell-is-your-interpreter",label:"The shell is your interpreter",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p4/s1":{markdown:`# Programs ask through system calls

## What it is

A system call lets a program request a kernel operation, such as opening a file or writing bytes.

## How it works

Applications usually call a library function. The kernel checks the arguments and permissions before returning a result or error.

## Syntax and options

These are selected trace lines. -e trace limits the displayed calls. File descriptors and trace details vary.

## Worked examples

\`\`\`bash
strace -e trace=openat cat /dev/null
\`\`\`

Example output

\`\`\`text
openat(AT_FDCWD, "/dev/null", O_RDONLY) = 3
\`\`\`

\`\`\`bash
strace -e trace=write printf 'ok\\n'
\`\`\`

Example output

\`\`\`text
write(1, "ok\\n", 3) = 3
\`\`\`

## Troubleshoot and verify

Tracing may require an installed strace package. Trace your own lab commands and treat traces as sensitive because they may expose arguments or data.

## Summary

Applications usually call a library function.

## Review questions

1. **What does openat return on success?** A file descriptor.
2. **What does write return on success?** The bytes written.
3. **Who checks access to a file?** The kernel.

## References

- [Official documentation](https://man7.org/linux/man-pages/man2/syscalls.2.html)

- [Open the animated lesson and practice](#/basics/4)
`,html:`<h3 id="theory-programs-ask-through-system-calls">Programs ask through system calls</h3><h4 id="theory-what-it-is">What it is</h4><p>A system call lets a program request a kernel operation, such as opening a file or writing bytes.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Applications usually call a library function. The kernel checks the arguments and permissions before returning a result or error.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>These are selected trace lines. -e trace limits the displayed calls. File descriptors and trace details vary.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>strace -e trace=openat cat /dev/null
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>openat(AT_FDCWD, &quot;/dev/null&quot;, O_RDONLY) = 3
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>strace -e trace=write printf &#39;ok\\n&#39;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>write(1, &quot;ok\\n&quot;, 3) = 3
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Tracing may require an installed strace package. Trace your own lab commands and treat traces as sensitive because they may expose arguments or data.</p>
<h4 id="theory-summary">Summary</h4><p>Applications usually call a library function.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What does openat return on success?</strong> A file descriptor.</li>
<li><strong>What does write return on success?</strong> The bytes written.</li>
<li><strong>Who checks access to a file?</strong> The kernel.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man2/syscalls.2.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/4">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-programs-ask-through-system-calls",label:"Programs ask through system calls",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p5/s1":{markdown:`# Same kernel, many distributions

## What it is

A distribution packages a Linux kernel, tools and policies together. Identify the distribution before following installation instructions.

## How it works

Ubuntu and Debian typically use APT with .deb packages. Current RHEL-family releases use DNF with RPM packages.

## Syntax and options

The first command illustrates an Ubuntu host. The second illustrates RHEL. grep’s ^ anchors the match to the start of each line.

## Worked examples

\`\`\`bash
grep '^ID=' /etc/os-release
\`\`\`

Example output

\`\`\`text
ID=ubuntu
\`\`\`

\`\`\`bash
grep '^ID=' /etc/os-release
\`\`\`

Example output

\`\`\`text
ID=rhel
\`\`\`

## Troubleshoot and verify

Check ID and VERSION_ID in /etc/os-release. The kernel release alone cannot establish which package manager you should use.

## Summary

Ubuntu and Debian typically use APT with .deb packages.

## Review questions

1. **Which formats does APT typically work with on Debian?** .deb.
2. **Which manager is usual on current RHEL?** DNF.
3. **Which file identifies the distribution?** /etc/os-release.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/os-release.5.html)

- [Open the animated lesson and practice](#/basics/5)
`,html:`<h3 id="theory-same-kernel-many-distributions">Same kernel, many distributions</h3><h4 id="theory-what-it-is">What it is</h4><p>A distribution packages a Linux kernel, tools and policies together. Identify the distribution before following installation instructions.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Ubuntu and Debian typically use APT with .deb packages. Current RHEL-family releases use DNF with RPM packages.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>The first command illustrates an Ubuntu host. The second illustrates RHEL. grep’s ^ anchors the match to the start of each line.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>grep &#39;^ID=&#39; /etc/os-release
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ID=ubuntu
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>grep &#39;^ID=&#39; /etc/os-release
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ID=rhel
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Check ID and VERSION_ID in /etc/os-release. The kernel release alone cannot establish which package manager you should use.</p>
<h4 id="theory-summary">Summary</h4><p>Ubuntu and Debian typically use APT with .deb packages.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which formats does APT typically work with on Debian?</strong> .deb.</li>
<li><strong>Which manager is usual on current RHEL?</strong> DNF.</li>
<li><strong>Which file identifies the distribution?</strong> /etc/os-release.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man5/os-release.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/5">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-same-kernel-many-distributions",label:"Same kernel, many distributions",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p6/s1":{markdown:`# Everything is a file

## What it is

Linux exposes devices and system information through file-like interfaces. Use the file type to distinguish devices from regular files.

## How it works

A character device can handle reads and writes in a driver. /dev/null discards writes and returns end of file on reads.

## Syntax and options

ls -l shows the file type as the first character. > sends standard output to the selected path.

## Worked examples

\`\`\`bash
ls -l /dev/null
\`\`\`

Example output

\`\`\`text
crw-rw-rw- 1 root root 1, 3 Nov 28 10:00 /dev/null
\`\`\`

\`\`\`bash
printf 'discard me\\n' > /dev/null
\`\`\`

Example output

\`\`\`text
(no terminal output)
\`\`\`

## Troubleshoot and verify

Check redirection targets before pressing Enter. An ordinary writable destination will be truncated by >. Use hostname to check the running name if /etc/hostname differs.

## Summary

A character device can handle reads and writes in a driver.

## Review questions

1. **What does c mean in ls -l?** Character device.
2. **What happens to writes to /dev/null?** They are discarded.
3. **Does redirection discard stderr by default?** No.

## References

- [Official documentation](https://man7.org/linux/man-pages/man4/null.4.html)

- [Open the animated lesson and practice](#/basics/6)
`,html:`<h3 id="theory-everything-is-a-file">Everything is a file</h3><h4 id="theory-what-it-is">What it is</h4><p>Linux exposes devices and system information through file-like interfaces. Use the file type to distinguish devices from regular files.</p>
<h4 id="theory-how-it-works">How it works</h4><p>A character device can handle reads and writes in a driver. /dev/null discards writes and returns end of file on reads.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>ls -l shows the file type as the first character. &gt; sends standard output to the selected path.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /dev/null
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>crw-rw-rw- 1 root root 1, 3 Nov 28 10:00 /dev/null
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>printf &#39;discard me\\n&#39; &gt; /dev/null
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>(no terminal output)
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Check redirection targets before pressing Enter. An ordinary writable destination will be truncated by &gt;. Use hostname to check the running name if /etc/hostname differs.</p>
<h4 id="theory-summary">Summary</h4><p>A character device can handle reads and writes in a driver.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What does c mean in ls -l?</strong> Character device.</li>
<li><strong>What happens to writes to /dev/null?</strong> They are discarded.</li>
<li><strong>Does redirection discard stderr by default?</strong> No.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man4/null.4.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/6">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-everything-is-a-file",label:"Everything is a file",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p7/s1":{markdown:`# Users & privileges

## What it is

Linux associates each process with user and group identities. These identities matter when checking permissions.

## How it works

User ID 0 identifies root. sudo checks its policy before starting a command under a target identity, normally root unless configured otherwise.

## Syntax and options

-u means different things here. id -u prints a numeric user ID. sudo -u root names the target user.

## Worked examples

\`\`\`bash
id -u
\`\`\`

Example output

\`\`\`text
1000
\`\`\`

\`\`\`bash
sudo -u root id -u
\`\`\`

Example output

\`\`\`text
0
\`\`\`

## Troubleshoot and verify

Run sudo only when needed and authorized. Use id -u again after the command to verify the calling shell’s identity. A denied sudo request may reflect local policy.

## Summary

User ID 0 identifies root.

## Review questions

1. **Which numeric ID is root?** 0.
2. **Does sudo -u root id -u change the parent shell?** No.
3. **What checks whether sudo is allowed?** The sudo policy.

## References

- [Official documentation](https://www.sudo.ws/docs/man/sudo.man/)

- [Open the animated lesson and practice](#/basics/7)
`,html:`<h3 id="theory-users-privileges">Users &amp; privileges</h3><h4 id="theory-what-it-is">What it is</h4><p>Linux associates each process with user and group identities. These identities matter when checking permissions.</p>
<h4 id="theory-how-it-works">How it works</h4><p>User ID 0 identifies root. sudo checks its policy before starting a command under a target identity, normally root unless configured otherwise.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>-u means different things here. id -u prints a numeric user ID. sudo -u root names the target user.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>id -u
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1000
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo -u root id -u
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Run sudo only when needed and authorized. Use id -u again after the command to verify the calling shell’s identity. A denied sudo request may reflect local policy.</p>
<h4 id="theory-summary">Summary</h4><p>User ID 0 identifies root.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which numeric ID is root?</strong> 0.</li>
<li><strong>Does sudo -u root id -u change the parent shell?</strong> No.</li>
<li><strong>What checks whether sudo is allowed?</strong> The sudo policy.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://www.sudo.ws/docs/man/sudo.man/" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/7">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-users-privileges",label:"Users & privileges",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m17/p8/s1":{markdown:`# The whole stack

## What it is

Keep the layers separate when troubleshooting. Hardware supplies resources, the kernel manages them, and user-space programs provide tools and services.

## How it works

A distribution assembles the layers into a system. A shell is one user-space application and programs use system calls to request kernel work.

## Syntax and options

Use uname -s for the kernel name and read ID for the user-space distribution.

## Worked examples

\`\`\`bash
uname -s
\`\`\`

Example output

\`\`\`text
Linux
\`\`\`

\`\`\`bash
grep '^ID=' /etc/os-release
\`\`\`

Example output

\`\`\`text
ID=debian
\`\`\`

## Troubleshoot and verify

On a container, distribution files can describe the container image while uname describes the shared running kernel.

## Summary

A distribution assembles the layers into a system.

## Review questions

1. **Which layer schedules processes?** The kernel.
2. **What interprets a command line?** The shell.
3. **Which file gives the distribution ID?** /etc/os-release.

## References

- [Official documentation](https://man7.org/linux/man-pages/man5/os-release.5.html)

- [Open the animated lesson and practice](#/basics/8)
`,html:`<h3 id="theory-the-whole-stack">The whole stack</h3><h4 id="theory-what-it-is">What it is</h4><p>Keep the layers separate when troubleshooting. Hardware supplies resources, the kernel manages them, and user-space programs provide tools and services.</p>
<h4 id="theory-how-it-works">How it works</h4><p>A distribution assembles the layers into a system. A shell is one user-space application and programs use system calls to request kernel work.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>Use uname -s for the kernel name and read ID for the user-space distribution.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>uname -s
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Linux
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>grep &#39;^ID=&#39; /etc/os-release
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ID=debian
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>On a container, distribution files can describe the container image while uname describes the shared running kernel.</p>
<h4 id="theory-summary">Summary</h4><p>A distribution assembles the layers into a system.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which layer schedules processes?</strong> The kernel.</li>
<li><strong>What interprets a command line?</strong> The shell.</li>
<li><strong>Which file gives the distribution ID?</strong> /etc/os-release.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man5/os-release.5.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/basics/8">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-the-whole-stack",label:"The whole stack",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]}},n=[{id:"basics-1",routes:["m17/p1/s1"],characters:1205},{id:"basics-2",routes:["m17/p2/s1"],characters:1273},{id:"basics-3",routes:["m17/p3/s1"],characters:1110},{id:"basics-4",routes:["m17/p4/s1"],characters:1261},{id:"basics-5",routes:["m17/p5/s1"],characters:1232},{id:"basics-6",routes:["m17/p6/s1"],characters:1274},{id:"basics-7",routes:["m17/p7/s1"],characters:1122},{id:"basics-8",routes:["m17/p8/s1"],characters:1158}],t={pages:e,sources:n};export{t as default,e as pages,n as sources};

const e={"m18/p1/s1":{markdown:`# Reading the prompt

## What it is

The Bash prompt shows that the shell is ready. A common prompt shows the username, hostname and current directory.

## How it works

The prompt is configurable. A trailing dollar sign commonly indicates a regular user and a hash often indicates root. Confirm identity with a command.

## Syntax and options

whoami prints the effective username. pwd prints the working directory. Type the command without copying the displayed prompt.

## Worked examples

\`\`\`bash
whoami
\`\`\`

Example output

\`\`\`text
alex
\`\`\`

\`\`\`bash
pwd
\`\`\`

Example output

\`\`\`text
/home/alex
\`\`\`

## Troubleshoot and verify

If your prompt looks different, check whoami and pwd before acting. A custom prompt can contain any text.

## Summary

The prompt is configurable.

## Review questions

1. **What does a tilde usually mean in a prompt?** Your home directory.
2. **How do you confirm the effective user?** whoami.
3. **Does a hash guarantee root?** No, prompts are configurable.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/1)
`,html:`<h3 id="theory-reading-the-prompt">Reading the prompt</h3><h4 id="theory-what-it-is">What it is</h4><p>The Bash prompt shows that the shell is ready. A common prompt shows the username, hostname and current directory.</p>
<h4 id="theory-how-it-works">How it works</h4><p>The prompt is configurable. A trailing dollar sign commonly indicates a regular user and a hash often indicates root. Confirm identity with a command.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>whoami prints the effective username. pwd prints the working directory. Type the command without copying the displayed prompt.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>whoami
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>alex
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alex
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If your prompt looks different, check whoami and pwd before acting. A custom prompt can contain any text.</p>
<h4 id="theory-summary">Summary</h4><p>The prompt is configurable.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What does a tilde usually mean in a prompt?</strong> Your home directory.</li>
<li><strong>How do you confirm the effective user?</strong> whoami.</li>
<li><strong>Does a hash guarantee root?</strong> No, prompts are configurable.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/1">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-reading-the-prompt",label:"Reading the prompt",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p2/s1":{markdown:`# Find your location and files

## What it is

Use pwd to see where you are and ls to see directory entries before editing or copying a file.

## How it works

Relative paths are resolved from the working directory. ls omits most names starting with a dot unless asked to include them.

## Syntax and options

ls -a includes . and .. as well as other dot names. -A excludes . and ... -l adds details and -h makes sizes human-readable with -l.

## Worked examples

\`\`\`bash
pwd
\`\`\`

Example output

\`\`\`text
/home/alex/projects
\`\`\`

\`\`\`bash
ls -A
\`\`\`

Example output

\`\`\`text
.env.example
README.md
\`\`\`

## Troubleshoot and verify

If an entry seems missing, check pwd and ls -la. Use ls -ld -- name for a directory’s own details.

## Summary

Relative paths are resolved from the working directory.

## Review questions

1. **Which option shows a long listing?** -l.
2. **What does -h change when combined with -l?** Size formatting.
3. **What does pwd show?** Your working directory.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/ls.1.html)

- [Open the animated lesson and practice](#/commands/2)
`,html:`<h3 id="theory-find-your-location-and-files">Find your location and files</h3><h4 id="theory-what-it-is">What it is</h4><p>Use pwd to see where you are and ls to see directory entries before editing or copying a file.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Relative paths are resolved from the working directory. ls omits most names starting with a dot unless asked to include them.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>ls -a includes . and .. as well as other dot names. -A excludes . and ... -l adds details and -h makes sizes human-readable with -l.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alex/projects
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -A
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>.env.example
README.md
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If an entry seems missing, check pwd and ls -la. Use ls -ld -- name for a directory’s own details.</p>
<h4 id="theory-summary">Summary</h4><p>Relative paths are resolved from the working directory.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which option shows a long listing?</strong> -l.</li>
<li><strong>What does -h change when combined with -l?</strong> Size formatting.</li>
<li><strong>What does pwd show?</strong> Your working directory.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/ls.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/2">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-find-your-location-and-files",label:"Find your location and files",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p3/s1":{markdown:`# cd: move around the directory tree

## What it is

cd changes the current shell’s working directory. Navigate first when you plan to use several relative paths.

## How it works

A leading slash starts at the filesystem root. A relative path starts from the current directory. Bash expands a standalone tilde to the home directory.

## Syntax and options

cd .. moves to the parent. cd - returns to the previous directory and prints it. In the examples && runs pwd only after a successful change.

## Worked examples

\`\`\`bash
cd /etc && pwd
\`\`\`

Example output

\`\`\`text
/etc
\`\`\`

\`\`\`bash
cd ~ && pwd
\`\`\`

Example output

\`\`\`text
/home/alex
\`\`\`

## Troubleshoot and verify

A failed cd leaves the working directory unchanged. Check spelling and search permissions on each directory with ls -ld.

## Summary

A leading slash starts at the filesystem root.

## Review questions

1. **What makes a path absolute?** A leading slash.
2. **What does cd - use?** The previous directory.
3. **How do you verify the destination?** Run pwd.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/3)
`,html:`<h3 id="theory-cd-move-around-the-directory-tree">cd: move around the directory tree</h3><h4 id="theory-what-it-is">What it is</h4><p>cd changes the current shell’s working directory. Navigate first when you plan to use several relative paths.</p>
<h4 id="theory-how-it-works">How it works</h4><p>A leading slash starts at the filesystem root. A relative path starts from the current directory. Bash expands a standalone tilde to the home directory.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>cd .. moves to the parent. cd - returns to the previous directory and prints it. In the examples &amp;&amp; runs pwd only after a successful change.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd /etc &amp;&amp; pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd ~ &amp;&amp; pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/home/alex
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>A failed cd leaves the working directory unchanged. Check spelling and search permissions on each directory with ls -ld.</p>
<h4 id="theory-summary">Summary</h4><p>A leading slash starts at the filesystem root.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What makes a path absolute?</strong> A leading slash.</li>
<li><strong>What does cd - use?</strong> The previous directory.</li>
<li><strong>How do you verify the destination?</strong> Run pwd.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/3">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-cd-move-around-the-directory-tree",label:"cd: move around the directory tree",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p4/s1":{markdown:`# Read and print with cat and echo

## What it is

cat writes file contents to standard output. echo prints its arguments. Use them for short text in the terminal.

## How it works

cat visits files in argument order. Quoting preserves spaces within one argument. echo’s handling of certain options and backslashes varies.

## Syntax and options

Pass paths to cat in the order you want them printed. For predictable escape handling, use printf with a fixed format.

## Worked examples

\`\`\`bash
echo "hello team"
\`\`\`

Example output

\`\`\`text
hello team
\`\`\`

\`\`\`bash
cat /etc/hostname
\`\`\`

Example output

\`\`\`text
web01
\`\`\`

## Troubleshoot and verify

Check paths and permissions if cat fails. Avoid printing binary files or secrets. Use a pager for long text.

## Summary

cat visits files in argument order.

## Review questions

1. **Does cat reorder files?** No.
2. **Why quote words with spaces?** To pass them as one argument.
3. **Which tool is preferable for predictable formatting?** printf.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/cat.1.html)

- [Open the animated lesson and practice](#/commands/4)
`,html:`<h3 id="theory-read-and-print-with-cat-and-echo">Read and print with cat and echo</h3><h4 id="theory-what-it-is">What it is</h4><p>cat writes file contents to standard output. echo prints its arguments. Use them for short text in the terminal.</p>
<h4 id="theory-how-it-works">How it works</h4><p>cat visits files in argument order. Quoting preserves spaces within one argument. echo’s handling of certain options and backslashes varies.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>Pass paths to cat in the order you want them printed. For predictable escape handling, use printf with a fixed format.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>echo &quot;hello team&quot;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>hello team
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/hostname
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>web01
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Check paths and permissions if cat fails. Avoid printing binary files or secrets. Use a pager for long text.</p>
<h4 id="theory-summary">Summary</h4><p>cat visits files in argument order.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Does cat reorder files?</strong> No.</li>
<li><strong>Why quote words with spaces?</strong> To pass them as one argument.</li>
<li><strong>Which tool is preferable for predictable formatting?</strong> printf.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/cat.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/4">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-read-and-print-with-cat-and-echo",label:"Read and print with cat and echo",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p5/s1":{markdown:`# Pipes & redirection

## What it is

A pipe sends one command’s standard output into another command’s standard input. Redirection sends a stream to or from a file.

## How it works

The shell connects streams before starting a command. File descriptor 1 is standard output and 2 is standard error.

## Syntax and options

Use | to connect commands. > truncates a destination, >> appends and 2> redirects standard error.

## Worked examples

\`\`\`bash
printf '%s\\n' INFO ERROR | grep '^ERROR$'
\`\`\`

Example output

\`\`\`text
ERROR
\`\`\`

\`\`\`bash
printf '%s\\n' ready > status.txt
\`\`\`

Example output

\`\`\`text
(no terminal output)
\`\`\`

## Troubleshoot and verify

Use a disposable directory for writes. Verify status.txt with cat. If a diagnostic still appears, check whether it went to standard error.

## Summary

The shell connects streams before starting a command.

## Review questions

1. **Which descriptor is stderr?** 2.
2. **Does > append?** No, use >>.
3. **What does a pipe connect by default?** The left command’s stdout to the right command’s stdin.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/5)
`,html:`<h3 id="theory-pipes-redirection">Pipes &amp; redirection</h3><h4 id="theory-what-it-is">What it is</h4><p>A pipe sends one command’s standard output into another command’s standard input. Redirection sends a stream to or from a file.</p>
<h4 id="theory-how-it-works">How it works</h4><p>The shell connects streams before starting a command. File descriptor 1 is standard output and 2 is standard error.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>Use | to connect commands. &gt; truncates a destination, &gt;&gt; appends and 2&gt; redirects standard error.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>printf &#39;%s\\n&#39; INFO ERROR | grep &#39;^ERROR$&#39;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ERROR
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>printf &#39;%s\\n&#39; ready &gt; status.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>(no terminal output)
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Use a disposable directory for writes. Verify status.txt with cat. If a diagnostic still appears, check whether it went to standard error.</p>
<h4 id="theory-summary">Summary</h4><p>The shell connects streams before starting a command.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which descriptor is stderr?</strong> 2.</li>
<li><strong>Does &gt; append?</strong> No, use &gt;&gt;.</li>
<li><strong>What does a pipe connect by default?</strong> The left command’s stdout to the right command’s stdin.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/5">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-pipes-redirection",label:"Pipes & redirection",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p6/s1":{markdown:`# Wildcards & quoting

## What it is

A filename pattern selects several paths. Quoting protects literal spaces or pattern characters when you mean one name.

## How it works

Bash expands an unquoted glob before launching the command. Single quotes preserve literal text. Double quotes preserve spaces while allowing parameter expansion.

## Syntax and options

The first example assumes two matching paths in the current directory. * matches zero or more characters and ? matches one.

## Worked examples

\`\`\`bash
printf '%s\\n' *.log
\`\`\`

Example output

\`\`\`text
app.log
worker.log
\`\`\`

\`\`\`bash
printf '%s\\n' 'weekly report.txt'
\`\`\`

Example output

\`\`\`text
weekly report.txt
\`\`\`

## Troubleshoot and verify

Check glob matches with printf before a file operation. In default Bash, an unmatched glob is usually passed literally. Dotfiles need explicit matching or a relevant shell option.

## Summary

Bash expands an unquoted glob before launching the command.

## Review questions

1. **Who expands *.log?** The shell.
2. **Does quoting *.log allow expansion?** No.
3. **Why preview a glob?** It may match files you did not expect.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/6)
`,html:`<h3 id="theory-wildcards-quoting">Wildcards &amp; quoting</h3><h4 id="theory-what-it-is">What it is</h4><p>A filename pattern selects several paths. Quoting protects literal spaces or pattern characters when you mean one name.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Bash expands an unquoted glob before launching the command. Single quotes preserve literal text. Double quotes preserve spaces while allowing parameter expansion.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>The first example assumes two matching paths in the current directory. * matches zero or more characters and ? matches one.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>printf &#39;%s\\n&#39; *.log
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>app.log
worker.log
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>printf &#39;%s\\n&#39; &#39;weekly report.txt&#39;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>weekly report.txt
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Check glob matches with printf before a file operation. In default Bash, an unmatched glob is usually passed literally. Dotfiles need explicit matching or a relevant shell option.</p>
<h4 id="theory-summary">Summary</h4><p>Bash expands an unquoted glob before launching the command.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li>*<em>Who expands <em>.log?</em></em> The shell.</li>
<li>*<em>Does quoting <em>.log allow expansion?</em></em> No.</li>
<li><strong>Why preview a glob?</strong> It may match files you did not expect.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/6">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-wildcards-quoting",label:"Wildcards & quoting",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p7/s1":{markdown:`# Viewing files

## What it is

Choose head for the start of a file, tail for the end, and less for interactive reading.

## How it works

head and tail operate on lines by default. less displays a window and lets you search without editing the file.

## Syntax and options

-n 2 selects two lines. These outputs assume a four-line lab file. In less notes.txt, use /word to search, n for the next match and q to quit.

## Worked examples

\`\`\`bash
head -n 2 notes.txt
\`\`\`

Example output

\`\`\`text
first line
second line
\`\`\`

\`\`\`bash
tail -n 2 notes.txt
\`\`\`

Example output

\`\`\`text
third line
fourth line
\`\`\`

## Troubleshoot and verify

If a short file shows fewer lines, check wc -l. If less is unavailable on a minimal image, use head or install it through the normal package workflow.

## Summary

head and tail operate on lines by default.

## Review questions

1. **Which utility reads the final lines?** tail.
2. **What quits less?** q.
3. **Do head and tail edit the file?** No.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/less.1.html)

- [Open the animated lesson and practice](#/commands/7)
`,html:`<h3 id="theory-viewing-files">Viewing files</h3><h4 id="theory-what-it-is">What it is</h4><p>Choose head for the start of a file, tail for the end, and less for interactive reading.</p>
<h4 id="theory-how-it-works">How it works</h4><p>head and tail operate on lines by default. less displays a window and lets you search without editing the file.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>-n 2 selects two lines. These outputs assume a four-line lab file. In less notes.txt, use /word to search, n for the next match and q to quit.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>head -n 2 notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>first line
second line
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tail -n 2 notes.txt
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>third line
fourth line
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If a short file shows fewer lines, check wc -l. If less is unavailable on a minimal image, use head or install it through the normal package workflow.</p>
<h4 id="theory-summary">Summary</h4><p>head and tail operate on lines by default.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Which utility reads the final lines?</strong> tail.</li>
<li><strong>What quits less?</strong> q.</li>
<li><strong>Do head and tail edit the file?</strong> No.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/less.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/7">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-viewing-files",label:"Viewing files",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p8/s1":{markdown:`# Find help for a Linux command

## What it is

Use local command help to check what the installed version supports.

## How it works

Bash help describes builtins. GNU programs often provide a --help option. man reads installed reference pages by topic and section.

## Syntax and options

The section number 1 selects user commands. In a pager, /pattern searches and q quits. whatis ls gives a one-line summary when its database is available.

## Worked examples

\`\`\`bash
type cd
\`\`\`

Example output

\`\`\`text
cd is a shell builtin
\`\`\`

\`\`\`bash
man 1 ls
\`\`\`

Example output

\`\`\`text
(opens the ls reference page)
\`\`\`

## Troubleshoot and verify

If man finds no page, try the command’s --help or the upstream manual. For a builtin use help followed by its name.

## Summary

Bash help describes builtins.

## Review questions

1. **Where do you look up Bash’s cd?** help cd.
2. **How do you choose the man section?** Pass the number before the name.
3. **What shows if a command is a builtin?** type.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/man.1.html)

- [Open the animated lesson and practice](#/commands/8)
`,html:`<h3 id="theory-find-help-for-a-linux-command">Find help for a Linux command</h3><h4 id="theory-what-it-is">What it is</h4><p>Use local command help to check what the installed version supports.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Bash help describes builtins. GNU programs often provide a --help option. man reads installed reference pages by topic and section.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>The section number 1 selects user commands. In a pager, /pattern searches and q quits. whatis ls gives a one-line summary when its database is available.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>type cd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd is a shell builtin
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>man 1 ls
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>(opens the ls reference page)
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If man finds no page, try the command’s --help or the upstream manual. For a builtin use help followed by its name.</p>
<h4 id="theory-summary">Summary</h4><p>Bash help describes builtins.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>Where do you look up Bash’s cd?</strong> help cd.</li>
<li><strong>How do you choose the man section?</strong> Pass the number before the name.</li>
<li><strong>What shows if a command is a builtin?</strong> type.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/man.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/8">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-find-help-for-a-linux-command",label:"Find help for a Linux command",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p9/s1":{markdown:`# Bash history and exit codes

## What it is

Bash history lets you recall earlier interactive commands. Exit status tells you whether the last command succeeded according to that program.

## How it works

history lists remembered entries. Reverse search with Ctrl+R lets you review a recalled line. $? expands to the last status before your next command runs.

## Syntax and options

history 3 asks for three entries. !! recalls the previous command in interactive Bash when history expansion is enabled.

## Worked examples

\`\`\`bash
true && printf '%s\\n' "$?"
\`\`\`

Example output

\`\`\`text
0
\`\`\`

\`\`\`bash
false; printf '%s\\n' "$?"
\`\`\`

Example output

\`\`\`text
1
\`\`\`

## Troubleshoot and verify

Review recalled text before executing. Avoid putting secrets on the command line, and check $? immediately because another command replaces it.

## Summary

history lists remembered entries.

## Review questions

1. **What usually means success?** Exit status 0.
2. **Can $? show a prior command after another command ran?** It holds only the most recent status.
3. **How do you search history interactively?** Ctrl+R.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/9)
`,html:`<h3 id="theory-bash-history-and-exit-codes">Bash history and exit codes</h3><h4 id="theory-what-it-is">What it is</h4><p>Bash history lets you recall earlier interactive commands. Exit status tells you whether the last command succeeded according to that program.</p>
<h4 id="theory-how-it-works">How it works</h4><p>history lists remembered entries. Reverse search with Ctrl+R lets you review a recalled line. $? expands to the last status before your next command runs.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>history 3 asks for three entries. !! recalls the previous command in interactive Bash when history expansion is enabled.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>true &amp;&amp; printf &#39;%s\\n&#39; &quot;$?&quot;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>false; printf &#39;%s\\n&#39; &quot;$?&quot;
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Review recalled text before executing. Avoid putting secrets on the command line, and check $? immediately because another command replaces it.</p>
<h4 id="theory-summary">Summary</h4><p>history lists remembered entries.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What usually means success?</strong> Exit status 0.</li>
<li><strong>Can $? show a prior command after another command ran?</strong> It holds only the most recent status.</li>
<li><strong>How do you search history interactively?</strong> Ctrl+R.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/9">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-bash-history-and-exit-codes",label:"Bash history and exit codes",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p10/s1":{markdown:`# Chaining & shortcuts

## What it is

Command lists let you select which operations run. An alias gives an interactive command a short name.

## How it works

With && the right command runs when the left succeeds. With || the right command runs when the left fails. A semicolon starts the next command independently of that result.

## Syntax and options

Use alias ll='ls -l' to define a shorthand in Bash. Test it in an interactive shell and inspect it with alias ll.

## Worked examples

\`\`\`bash
true && echo ready
\`\`\`

Example output

\`\`\`text
ready
\`\`\`

\`\`\`bash
false || echo fallback
\`\`\`

Example output

\`\`\`text
fallback
\`\`\`

## Troubleshoot and verify

Avoid blindly chaining commands that modify files. Check each exit status and use type ll to see what the alias expands to.

## Summary

With && the right command runs when the left succeeds.

## Review questions

1. **When does the right side of && run?** On success.
2. **When does the right side of || run?** On failure.
3. **Does an alias change the original command?** No, it gives you another spelling.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/bash.1.html)

- [Open the animated lesson and practice](#/commands/10)
`,html:`<h3 id="theory-chaining-shortcuts">Chaining &amp; shortcuts</h3><h4 id="theory-what-it-is">What it is</h4><p>Command lists let you select which operations run. An alias gives an interactive command a short name.</p>
<h4 id="theory-how-it-works">How it works</h4><p>With &amp;&amp; the right command runs when the left succeeds. With || the right command runs when the left fails. A semicolon starts the next command independently of that result.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>Use alias ll=&#39;ls -l&#39; to define a shorthand in Bash. Test it in an interactive shell and inspect it with alias ll.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>true &amp;&amp; echo ready
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ready
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>false || echo fallback
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>fallback
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>Avoid blindly chaining commands that modify files. Check each exit status and use type ll to see what the alias expands to.</p>
<h4 id="theory-summary">Summary</h4><p>With &amp;&amp; the right command runs when the left succeeds.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>When does the right side of &amp;&amp; run?</strong> On success.</li>
<li><strong>When does the right side of || run?</strong> On failure.</li>
<li><strong>Does an alias change the original command?</strong> No, it gives you another spelling.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/bash.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/10">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-chaining-shortcuts",label:"Chaining & shortcuts",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]},"m18/p11/s1":{markdown:`# Put the commands together

## What it is

Use a simple routine when entering an unfamiliar directory. Find your location, inspect the entries and read a small portion of the file you need.

## How it works

Each command answers a different question. You can guard later commands with && so they run only if the preceding work succeeds.

## Syntax and options

pwd shows the current path. ls -A includes most dotfiles. head -n 1 prints the first line.

## Worked examples

\`\`\`bash
cd /etc && pwd
\`\`\`

Example output

\`\`\`text
/etc
\`\`\`

\`\`\`bash
head -n 1 /etc/hostname
\`\`\`

Example output

\`\`\`text
web01
\`\`\`

## Troubleshoot and verify

If navigation fails, verify the path before running another relative command. Read only files you have permission to access.

## Summary

Each command answers a different question.

## Review questions

1. **What comes first in an unfamiliar shell?** Confirm the working directory.
2. **Which command previews one line?** head -n 1.
3. **Why use && after cd?** So the next operation cannot run in the wrong directory after a failed change.

## References

- [Official documentation](https://man7.org/linux/man-pages/man1/head.1.html)

- [Open the animated lesson and practice](#/commands/11)
`,html:`<h3 id="theory-put-the-commands-together">Put the commands together</h3><h4 id="theory-what-it-is">What it is</h4><p>Use a simple routine when entering an unfamiliar directory. Find your location, inspect the entries and read a small portion of the file you need.</p>
<h4 id="theory-how-it-works">How it works</h4><p>Each command answers a different question. You can guard later commands with &amp;&amp; so they run only if the preceding work succeeds.</p>
<h4 id="theory-syntax-and-options">Syntax and options</h4><p>pwd shows the current path. ls -A includes most dotfiles. head -n 1 prints the first line.</p>
<h4 id="theory-worked-examples">Worked examples</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cd /etc &amp;&amp; pwd
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>head -n 1 /etc/hostname
</code></pre></figure>
<p>Example output</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>web01
</code></pre></figure>
<h4 id="theory-troubleshoot-and-verify">Troubleshoot and verify</h4><p>If navigation fails, verify the path before running another relative command. Read only files you have permission to access.</p>
<h4 id="theory-summary">Summary</h4><p>Each command answers a different question.</p>
<h4 id="theory-review-questions">Review questions</h4><ol>
<li><strong>What comes first in an unfamiliar shell?</strong> Confirm the working directory.</li>
<li><strong>Which command previews one line?</strong> head -n 1.</li>
<li><strong>Why use &amp;&amp; after cd?</strong> So the next operation cannot run in the wrong directory after a failed change.</li>
</ol>
<h4 id="theory-references">References</h4><ul>
<li><p><a href="https://man7.org/linux/man-pages/man1/head.1.html" target="_blank" rel="noopener noreferrer">Official documentation</a></p>
</li>
<li><p><a href="#/commands/11">Open the animated lesson and practice</a></p>
</li>
</ul>
`,headings:[{id:"theory-put-the-commands-together",label:"Put the commands together",depth:1},{id:"theory-what-it-is",label:"What it is",depth:2},{id:"theory-how-it-works",label:"How it works",depth:2},{id:"theory-syntax-and-options",label:"Syntax and options",depth:2},{id:"theory-worked-examples",label:"Worked examples",depth:2},{id:"theory-troubleshoot-and-verify",label:"Troubleshoot and verify",depth:2},{id:"theory-summary",label:"Summary",depth:2},{id:"theory-review-questions",label:"Review questions",depth:2},{id:"theory-references",label:"References",depth:2}]}},t=[{id:"commands-1",routes:["m18/p1/s1"],characters:1143},{id:"commands-2",routes:["m18/p2/s1"],characters:1132},{id:"commands-3",routes:["m18/p3/s1"],characters:1183},{id:"commands-4",routes:["m18/p4/s1"],characters:1151},{id:"commands-5",routes:["m18/p5/s1"],characters:1208},{id:"commands-6",routes:["m18/p6/s1"],characters:1287},{id:"commands-7",routes:["m18/p7/s1"],characters:1137},{id:"commands-8",routes:["m18/p8/s1"],characters:1152},{id:"commands-9",routes:["m18/p9/s1"],characters:1267},{id:"commands-10",routes:["m18/p10/s1"],characters:1222},{id:"commands-11",routes:["m18/p11/s1"],characters:1228}],n={pages:e,sources:t};export{n as default,e as pages,t as sources};

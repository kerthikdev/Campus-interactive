const e={"m16/p1/s1":{markdown:'### Production Bash Scripting Fundamentals\n\n#### Key Topics Covered:\n- Portable shebang: `#!/usr/bin/env bash`\n- Strict defensive bash mode: `set -euo pipefail`\n  - `-e`: exit immediately if any command returns non-zero\n  - `-u`: treat unset variables as an error\n  - `-o pipefail`: return value of pipeline is status of last failed command\n- Positional parameters: `$0` (script name), `$1..$9` (arguments), `$#` (count), `$@` (all arguments)\n\n```bash\n#!/usr/bin/env bash\nset -euo pipefail\n\necho "Executing $0 with $# arguments..."\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*',html:`<h3 id="theory-production-bash-scripting-fundamentals">Production Bash Scripting Fundamentals</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Portable shebang: <code>#!/usr/bin/env bash</code></li>
<li>Strict defensive bash mode: <code>set -euo pipefail</code><ul>
<li><code>-e</code>: exit immediately if any command returns non-zero</li>
<li><code>-u</code>: treat unset variables as an error</li>
<li><code>-o pipefail</code>: return value of pipeline is status of last failed command</li>
</ul>
</li>
<li>Positional parameters: <code>$0</code> (script name), <code>$1..$9</code> (arguments), <code>$#</code> (count), <code>$@</code> (all arguments)</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>#!/usr/bin/env bash
set -euo pipefail

echo &quot;Executing $0 with $# arguments...&quot;
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-production-bash-scripting-fundamentals",label:"Production Bash Scripting Fundamentals",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m16/p2/s1":{markdown:`### Bash Functions & Control Loops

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
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-bash-functions-control-loops">Bash Functions &amp; Control Loops</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Defining functions with <code>local</code> variable scoping to prevent global leakage</li>
<li><code>for</code> loops over lists and file globs</li>
<li><code>while read -r line</code> loops for reading files line by line</li>
<li>Error handling inside functions and returning custom status codes (<code>return 1</code>)</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>#!/usr/bin/env bash
set -euo pipefail

log() {
    local message=&quot;$1&quot;
    echo &quot;[$(date &#39;+%Y-%m-%d %H:%M:%S&#39;)] $message&quot;
}

for host in &quot;server1&quot; &quot;server2&quot; &quot;server3&quot;; do
    log &quot;Checking connection to $host...&quot;
done
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-bash-functions-control-loops",label:"Bash Functions & Control Loops",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m16/p3/s1":{markdown:`### DevOps Automation Scripts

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
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-devops-automation-scripts">DevOps Automation Scripts</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Structuring production automation scripts</li>
<li>Signal traps for graceful cleanup: <code>trap cleanup EXIT INT TERM</code></li>
<li>Automated server health audits</li>
<li>Automated database and filesystem backup rotation</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>#!/usr/bin/env bash
set -euo pipefail

cleanup() {
    echo &quot;Script finished or interrupted. Cleaning temporary files...&quot;
    rm -f /tmp/lock.pid
}
trap cleanup EXIT

echo &quot;Performing automated system audit...&quot;
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-devops-automation-scripts",label:"DevOps Automation Scripts",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m16/p4/s1":{markdown:"### Script Execution & Permissions\n\n#### Key Topics Covered:\n- Making script directly executable: `chmod +x script.sh` -> `./script.sh`\n- Executing via shell interpreter: `bash script.sh` (does not require execute bit)\n- Sourcing script in current shell: `source script.sh` or `. script.sh` (runs in parent shell environment)\n- Subshell execution: `(cd /tmp && ls)` (preserves parent working directory and environment)\n\n```bash\n# Make script executable\nchmod 750 /opt/scripts/deploy.sh\n\n# Execute in child process\n./deploy.sh\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-script-execution-permissions">Script Execution &amp; Permissions</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Making script directly executable: <code>chmod +x script.sh</code> -&gt; <code>./script.sh</code></li>
<li>Executing via shell interpreter: <code>bash script.sh</code> (does not require execute bit)</li>
<li>Sourcing script in current shell: <code>source script.sh</code> or <code>. script.sh</code> (runs in parent shell environment)</li>
<li>Subshell execution: <code>(cd /tmp &amp;&amp; ls)</code> (preserves parent working directory and environment)</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Make script executable
chmod 750 /opt/scripts/deploy.sh

# Execute in child process
./deploy.sh
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-script-execution-permissions",label:"Script Execution & Permissions",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},o=[{id:"l_16_1",routes:["m16/p1/s1"],characters:668},{id:"l_16_2",routes:["m16/p2/s1"],characters:681},{id:"l_16_3",routes:["m16/p3/s1"],characters:607},{id:"l_16_4",routes:["m16/p4/s1"],characters:662}],n={pages:e,sources:o};export{n as default,e as pages,o as sources};

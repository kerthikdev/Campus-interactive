const e={"m12/p1/s1":{markdown:'### The $PATH Environment Variable\n\n#### Key Topics Covered:\n- How the shell resolves binary executables across colon-delimited directories in `$PATH`\n- Appending directory: `export PATH="/opt/myapp/bin:$PATH"`\n- Locating binaries: `which <cmd>`, `whereis <cmd>`, `type <cmd>`\n- Security risk of adding `.` (current working directory) into `$PATH`\n\n```bash\n# Print current path\necho $PATH\n\n# Inspect resolution\nwhich python3\nwhereis nginx\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*',html:`<h3 id="theory-the-path-environment-variable">The $PATH Environment Variable</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>How the shell resolves binary executables across colon-delimited directories in <code>$PATH</code></li>
<li>Appending directory: <code>export PATH=&quot;/opt/myapp/bin:$PATH&quot;</code></li>
<li>Locating binaries: <code>which &lt;cmd&gt;</code>, <code>whereis &lt;cmd&gt;</code>, <code>type &lt;cmd&gt;</code></li>
<li>Security risk of adding <code>.</code> (current working directory) into <code>$PATH</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Print current path
echo $PATH

# Inspect resolution
which python3
whereis nginx
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-the-path-environment-variable",label:"The $PATH Environment Variable",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m12/p2/s1":{markdown:"### Shell Startup Scripts: bashrc vs profile\n\n#### Key Topics Covered:\n- Login Shells (SSH, console): executes `/etc/profile` -> `~/.bash_profile` or `~/.profile`\n- Non-Login Interactive Shells (new terminal tab, subshell): executes `/etc/bash.bashrc` -> `~/.bashrc`\n- Non-Interactive Shells (scripts, cron jobs): reads only `$BASH_ENV`\n- Placing aliases, functions, custom prompts in `~/.bashrc`\n\n```bash\n# Reload changes in current shell\nsource ~/.bashrc\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-shell-startup-scripts-bashrc-vs-profile">Shell Startup Scripts: bashrc vs profile</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Login Shells (SSH, console): executes <code>/etc/profile</code> -&gt; <code>~/.bash_profile</code> or <code>~/.profile</code></li>
<li>Non-Login Interactive Shells (new terminal tab, subshell): executes <code>/etc/bash.bashrc</code> -&gt; <code>~/.bashrc</code></li>
<li>Non-Interactive Shells (scripts, cron jobs): reads only <code>$BASH_ENV</code></li>
<li>Placing aliases, functions, custom prompts in <code>~/.bashrc</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Reload changes in current shell
source ~/.bashrc
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-shell-startup-scripts-bashrc-vs-profile",label:"Shell Startup Scripts: bashrc vs profile",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m12/p3/s1":{markdown:'### System-Wide vs User-Level Environment Variables\n\n#### Key Topics Covered:\n- System-wide static variables in `/etc/environment` (key=value, no export keyword)\n- System-wide script hooks in `/etc/profile.d/*.sh`\n- User-level variables in `~/.profile` or `~/.bashrc`\n- Scope precedence rules\n\n```bash\n# Set system-wide environment variable\necho "APP_ENV=production" | sudo tee -a /etc/environment\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*',html:`<h3 id="theory-system-wide-vs-user-level-environment-variables">System-Wide vs User-Level Environment Variables</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>System-wide static variables in <code>/etc/environment</code> (key=value, no export keyword)</li>
<li>System-wide script hooks in <code>/etc/profile.d/*.sh</code></li>
<li>User-level variables in <code>~/.profile</code> or <code>~/.bashrc</code></li>
<li>Scope precedence rules</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Set system-wide environment variable
echo &quot;APP_ENV=production&quot; | sudo tee -a /etc/environment
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-system-wide-vs-user-level-environment-variables",label:"System-Wide vs User-Level Environment Variables",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m12/p4/s1":{markdown:`### Exporting Variables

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
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-exporting-variables">Exporting Variables</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Local shell variables (not inherited by child subshells) vs exported environment variables</li>
<li>Exporting: <code>export DATABASE_URL=&quot;postgres://...&quot;</code></li>
<li>Passing scoped environment variables inline: <code>PORT=8080 node app.js</code></li>
<li>Inspecting active environment: <code>printenv</code> and <code>env</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Local variable (lost in subshell)
VAR=&quot;test&quot;
bash -c &#39;echo $VAR&#39;  # Prints empty

# Exported variable (passed to child processes)
export VAR=&quot;test&quot;
bash -c &#39;echo $VAR&#39;  # Prints test
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-exporting-variables",label:"Exporting Variables",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},o=[{id:"l_12_1",routes:["m12/p1/s1"],characters:575},{id:"l_12_2",routes:["m12/p2/s1"],characters:593},{id:"l_12_3",routes:["m12/p3/s1"],characters:534},{id:"l_12_4",routes:["m12/p4/s1"],characters:650}],n={pages:e,sources:o};export{n as default,e as pages,o as sources};

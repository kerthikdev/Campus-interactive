const e={"m13/p1/s1":{markdown:"### Cron Job Scheduling\n\n#### Key Topics Covered:\n- Standard 5-field syntax: `* * * * * command` (min, hour, day-of-month, month, day-of-week)\n- Managing user crontab: `crontab -e` (edit), `crontab -l` (list), `crontab -r` (remove)\n- System-wide crontabs in `/etc/crontab` and `/etc/cron.d/*`\n- Shorthand macros: `@reboot`, `@daily`, `@weekly`, `@hourly`\n\n```bash\n# Edit crontab\ncrontab -e\n\n# Run health check every 10 minutes\n# */10 * * * * /opt/scripts/healthcheck.sh >> /var/log/health.log 2>&1\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-cron-job-scheduling">Cron Job Scheduling</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Standard 5-field syntax: <code>* * * * * command</code> (min, hour, day-of-month, month, day-of-week)</li>
<li>Managing user crontab: <code>crontab -e</code> (edit), <code>crontab -l</code> (list), <code>crontab -r</code> (remove)</li>
<li>System-wide crontabs in <code>/etc/crontab</code> and <code>/etc/cron.d/*</code></li>
<li>Shorthand macros: <code>@reboot</code>, <code>@daily</code>, <code>@weekly</code>, <code>@hourly</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Edit crontab
crontab -e

# Run health check every 10 minutes
# */10 * * * * /opt/scripts/healthcheck.sh &gt;&gt; /var/log/health.log 2&gt;&amp;1
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-cron-job-scheduling",label:"Cron Job Scheduling",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m13/p2/s1":{markdown:`### One-Off Task Execution: at & batch

#### Key Topics Covered:
- Scheduling one-time commands with \`at <time_spec>\`
- Viewing queued jobs with \`atq\`
- Removing scheduled jobs with \`atrm <job_id>\`
- Running background tasks only when system CPU load average falls below threshold with \`batch\`

\`\`\`bash
# Schedule script to run at 2:00 AM tomorrow
echo "/opt/scripts/archive_logs.sh" | at 02:00 tomorrow

# List pending jobs
atq
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-one-off-task-execution-at-batch">One-Off Task Execution: at &amp; batch</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Scheduling one-time commands with <code>at &lt;time_spec&gt;</code></li>
<li>Viewing queued jobs with <code>atq</code></li>
<li>Removing scheduled jobs with <code>atrm &lt;job_id&gt;</code></li>
<li>Running background tasks only when system CPU load average falls below threshold with <code>batch</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Schedule script to run at 2:00 AM tomorrow
echo &quot;/opt/scripts/archive_logs.sh&quot; | at 02:00 tomorrow

# List pending jobs
atq
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-one-off-task-execution-at-batch",label:"One-Off Task Execution: at & batch",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m13/p3/s1":{markdown:"### Production Recurring Job Patterns\n\n#### Key Topics Covered:\n- Defining `SHELL` and explicit `PATH` at top of crontabs\n- Explicit logging of stdout and stderr: `>> /var/log/app.log 2>&1`\n- Preventing concurrent overlapping job runs using `flock`\n- Systemd timers as modern alternatives to cron\n\n```bash\n# Run with flock to prevent concurrent overlapping executions\n# 0 * * * * /usr/bin/flock -n /tmp/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-production-recurring-job-patterns">Production Recurring Job Patterns</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Defining <code>SHELL</code> and explicit <code>PATH</code> at top of crontabs</li>
<li>Explicit logging of stdout and stderr: <code>&gt;&gt; /var/log/app.log 2&gt;&amp;1</code></li>
<li>Preventing concurrent overlapping job runs using <code>flock</code></li>
<li>Systemd timers as modern alternatives to cron</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Run with flock to prevent concurrent overlapping executions
# 0 * * * * /usr/bin/flock -n /tmp/backup.lock /opt/scripts/backup.sh &gt;&gt; /var/log/backup.log 2&gt;&amp;1
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-production-recurring-job-patterns",label:"Production Recurring Job Patterns",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m13/p4/s1":{markdown:`### Auditing & Troubleshooting Cron Logs

#### Key Topics Covered:
- Locating cron execution traces in \`/var/log/syslog\` or \`/var/log/cron\`
- Querying cron daemon logs via \`journalctl -u cron\`
- Diagnosing common failures: missing environment variables, wrong permissions, incorrect path

\`\`\`bash
# Search syslog for cron job execution history
sudo grep CRON /var/log/syslog | tail -n 20

# Query journald for cron daemon events
journalctl -u cron.service -n 50 --no-pager
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-auditing-troubleshooting-cron-logs">Auditing &amp; Troubleshooting Cron Logs</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Locating cron execution traces in <code>/var/log/syslog</code> or <code>/var/log/cron</code></li>
<li>Querying cron daemon logs via <code>journalctl -u cron</code></li>
<li>Diagnosing common failures: missing environment variables, wrong permissions, incorrect path</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Search syslog for cron job execution history
sudo grep CRON /var/log/syslog | tail -n 20

# Query journald for cron daemon events
journalctl -u cron.service -n 50 --no-pager
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-auditing-troubleshooting-cron-logs",label:"Auditing & Troubleshooting Cron Logs",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},o=[{id:"l_13_1",routes:["m13/p1/s1"],characters:634},{id:"l_13_2",routes:["m13/p2/s1"],characters:565},{id:"l_13_3",routes:["m13/p3/s1"],characters:602},{id:"l_13_4",routes:["m13/p4/s1"],characters:609}],n={pages:e,sources:o};export{n as default,e as pages,o as sources};

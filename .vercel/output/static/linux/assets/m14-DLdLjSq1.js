const e={"m14/p1/s1":{markdown:"### CPU Load & Multi-Core Utilization\n\n#### Key Topics Covered:\n- Deciphering 1, 5, and 15-minute load averages in `uptime`\n- Comparing load average against CPU cores (`nproc`)\n- CPU time metrics in `top`: `us` (user), `sy` (kernel), `ni` (nice), `id` (idle), `wa` (iowait)\n- Per-core utilization breakdown with `mpstat -P ALL 1 3`\n\n```bash\n# System uptime and load\nuptime\n\n# Available logical CPU cores\nnproc\n\n# Per-core breakdown\nmpstat -P ALL 1 2\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-cpu-load-multi-core-utilization">CPU Load &amp; Multi-Core Utilization</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Deciphering 1, 5, and 15-minute load averages in <code>uptime</code></li>
<li>Comparing load average against CPU cores (<code>nproc</code>)</li>
<li>CPU time metrics in <code>top</code>: <code>us</code> (user), <code>sy</code> (kernel), <code>ni</code> (nice), <code>id</code> (idle), <code>wa</code> (iowait)</li>
<li>Per-core utilization breakdown with <code>mpstat -P ALL 1 3</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># System uptime and load
uptime

# Available logical CPU cores
nproc

# Per-core breakdown
mpstat -P ALL 1 2
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-cpu-load-multi-core-utilization",label:"CPU Load & Multi-Core Utilization",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m14/p2/s1":{markdown:'### Memory Usage & Paging: free & vmstat\n\n#### Key Topics Covered:\n- `free -h`: total, used, free, shared, buff/cache, available\n- Understanding why "available" memory matters more than "free"\n- Diagnosing swap thrashing: `vmstat 1 5` (`si` swap-in and `so` swap-out)\n- Continuous non-zero `si` / `so` indicates memory exhaustion\n\n```bash\n# Inspect memory and swap in human-readable units\nfree -h\n\n# Sample virtual memory statistics every second\nvmstat 1 5\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*',html:`<h3 id="theory-memory-usage-paging-free-vmstat">Memory Usage &amp; Paging: free &amp; vmstat</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li><code>free -h</code>: total, used, free, shared, buff/cache, available</li>
<li>Understanding why &quot;available&quot; memory matters more than &quot;free&quot;</li>
<li>Diagnosing swap thrashing: <code>vmstat 1 5</code> (<code>si</code> swap-in and <code>so</code> swap-out)</li>
<li>Continuous non-zero <code>si</code> / <code>so</code> indicates memory exhaustion</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Inspect memory and swap in human-readable units
free -h

# Sample virtual memory statistics every second
vmstat 1 5
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-memory-usage-paging-free-vmstat",label:"Memory Usage & Paging: free & vmstat",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m14/p3/s1":{markdown:`### Storage Bottlenecks & Disk I/O Triaging

#### Key Topics Covered:
- Identifying I/O wait overhead (\`%wa\`)
- Querying extended block statistics: \`iostat -xz 1 3\`
- Key metric: \`%util\` approaching 100% indicates disk saturation
- Real-time per-process I/O consumer monitoring: \`sudo iotop -o\`

\`\`\`bash
# Storage device utilization
iostat -xz 1 3

# Show processes actively generating I/O
sudo iotop -o
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-storage-bottlenecks-disk-i-o-triaging">Storage Bottlenecks &amp; Disk I/O Triaging</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Identifying I/O wait overhead (<code>%wa</code>)</li>
<li>Querying extended block statistics: <code>iostat -xz 1 3</code></li>
<li>Key metric: <code>%util</code> approaching 100% indicates disk saturation</li>
<li>Real-time per-process I/O consumer monitoring: <code>sudo iotop -o</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Storage device utilization
iostat -xz 1 3

# Show processes actively generating I/O
sudo iotop -o
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-storage-bottlenecks-disk-i-o-triaging",label:"Storage Bottlenecks & Disk I/O Triaging",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m14/p4/s1":{markdown:`### Network Throughput & Bandwidth Monitoring

#### Key Topics Covered:
- Real-time ingress/egress graphs with \`nload\`
- Profiling top socket bandwidth consumers with \`sudo iftop -i eth0\`
- Monitoring interface packet drop counters and errors with \`ip -s link\`

\`\`\`bash
# Check interface errors and drops
ip -s link show dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-network-throughput-bandwidth-monitoring">Network Throughput &amp; Bandwidth Monitoring</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Real-time ingress/egress graphs with <code>nload</code></li>
<li>Profiling top socket bandwidth consumers with <code>sudo iftop -i eth0</code></li>
<li>Monitoring interface packet drop counters and errors with <code>ip -s link</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Check interface errors and drops
ip -s link show dev eth0
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-network-throughput-bandwidth-monitoring",label:"Network Throughput & Bandwidth Monitoring",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},o=[{id:"l_14_1",routes:["m14/p1/s1"],characters:586},{id:"l_14_2",routes:["m14/p2/s1"],characters:593},{id:"l_14_3",routes:["m14/p3/s1"],characters:540},{id:"l_14_4",routes:["m14/p4/s1"],characters:466}],t={pages:e,sources:o};export{t as default,e as pages,o as sources};

const e={"m10/p1/s1":{markdown:"### Archiving & Sync: tar, gzip, rsync\n\n#### Key Topics Covered:\n- Creating compressed archives: `tar -czvf <archive.tar.gz> <source_dir>`\n- Inspecting contents without extracting: `tar -tzvf <archive.tar.gz>`\n- Extracting archives: `tar -xzvf <archive.tar.gz> -C /destination/`\n- High-velocity differential synchronization with `rsync`:\n  - `-a`: archive mode (preserves permissions, ownership, timestamps, symlinks)\n  - `-v`: verbose\n  - `-z`: compression during transit\n  - `-P`: progress bar and resume interrupted transfers\n  - `--delete`: removes orphaned destination files\n\n```bash\n# Create timestamped tarball\ntar -czvf /backup/app_$(date +%F).tar.gz -C /opt app\n\n# Sync directory\nrsync -avzP --delete /opt/app/ /backup/app_mirror/\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-archiving-sync-tar-gzip-rsync">Archiving &amp; Sync: tar, gzip, rsync</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Creating compressed archives: <code>tar -czvf &lt;archive.tar.gz&gt; &lt;source_dir&gt;</code></li>
<li>Inspecting contents without extracting: <code>tar -tzvf &lt;archive.tar.gz&gt;</code></li>
<li>Extracting archives: <code>tar -xzvf &lt;archive.tar.gz&gt; -C /destination/</code></li>
<li>High-velocity differential synchronization with <code>rsync</code>:<ul>
<li><code>-a</code>: archive mode (preserves permissions, ownership, timestamps, symlinks)</li>
<li><code>-v</code>: verbose</li>
<li><code>-z</code>: compression during transit</li>
<li><code>-P</code>: progress bar and resume interrupted transfers</li>
<li><code>--delete</code>: removes orphaned destination files</li>
</ul>
</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Create timestamped tarball
tar -czvf /backup/app_$(date +%F).tar.gz -C /opt app

# Sync directory
rsync -avzP --delete /opt/app/ /backup/app_mirror/
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-archiving-sync-tar-gzip-rsync",label:"Archiving & Sync: tar, gzip, rsync",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m10/p2/s1":{markdown:`### Incremental Backup Strategies

#### Key Topics Covered:
- Full backup vs differential vs incremental
- Space-efficient daily snapshots using \`rsync --link-dest\` (creates hard links to unchanged files from previous day)
- Backup retention and pruning using \`find -mtime\`

\`\`\`bash
# Incremental backup using previous backup as reference
rsync -a --delete --link-dest=/backup/yesterday /source/ /backup/today/

# Prune archives older than 30 days
find /backup -name "*.tar.gz" -type f -mtime +30 -delete
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-incremental-backup-strategies">Incremental Backup Strategies</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Full backup vs differential vs incremental</li>
<li>Space-efficient daily snapshots using <code>rsync --link-dest</code> (creates hard links to unchanged files from previous day)</li>
<li>Backup retention and pruning using <code>find -mtime</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Incremental backup using previous backup as reference
rsync -a --delete --link-dest=/backup/yesterday /source/ /backup/today/

# Prune archives older than 30 days
find /backup -name &quot;*.tar.gz&quot; -type f -mtime +30 -delete
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-incremental-backup-strategies",label:"Incremental Backup Strategies",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m10/p3/s1":{markdown:`### Point-in-Time Snapshot Tools

#### Key Topics Covered:
- Copy-On-Write (COW) snapshot architecture
- Creating LVM volume snapshots: \`lvcreate -L 2G -s -n lv_snap /dev/vg/lv_data\`
- Mounting read-only snapshot for consistent backups
- Merging / restoring snapshot: \`lvconvert --merge\`
- Btrfs and ZFS instantaneous subvolume snapshots

\`\`\`bash
# Create 2GB COW snapshot of logical volume
sudo lvcreate -L 2G -s -n data_snap /dev/vg_storage/lv_data

# Mount snapshot to backup consistent state
sudo mount -o ro /dev/vg_storage/data_snap /mnt/snapshot
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-point-in-time-snapshot-tools">Point-in-Time Snapshot Tools</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Copy-On-Write (COW) snapshot architecture</li>
<li>Creating LVM volume snapshots: <code>lvcreate -L 2G -s -n lv_snap /dev/vg/lv_data</code></li>
<li>Mounting read-only snapshot for consistent backups</li>
<li>Merging / restoring snapshot: <code>lvconvert --merge</code></li>
<li>Btrfs and ZFS instantaneous subvolume snapshots</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Create 2GB COW snapshot of logical volume
sudo lvcreate -L 2G -s -n data_snap /dev/vg_storage/lv_data

# Mount snapshot to backup consistent state
sudo mount -o ro /dev/vg_storage/data_snap /mnt/snapshot
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-point-in-time-snapshot-tools",label:"Point-in-Time Snapshot Tools",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m10/p4/s1":{markdown:`### Remote Secure Backup: scp, sftp

#### Key Topics Covered:
- Secure copy over SSH: \`scp -P <port> -r <source> <user>@<host>:<dest>\`
- Interactive and batch scriptable SFTP: \`sftp -b <batchfile> <user>@<host>\`
- Automating offsite backups with non-interactive SSH keypairs

\`\`\`bash
# Push compressed backup to remote storage server
scp -i ~/.ssh/backup_key /backup/app_latest.tar.gz backup-user@10.0.1.200:/data/incoming/
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-remote-secure-backup-scp-sftp">Remote Secure Backup: scp, sftp</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Secure copy over SSH: <code>scp -P &lt;port&gt; -r &lt;source&gt; &lt;user&gt;@&lt;host&gt;:&lt;dest&gt;</code></li>
<li>Interactive and batch scriptable SFTP: <code>sftp -b &lt;batchfile&gt; &lt;user&gt;@&lt;host&gt;</code></li>
<li>Automating offsite backups with non-interactive SSH keypairs</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Push compressed backup to remote storage server
scp -i ~/.ssh/backup_key /backup/app_latest.tar.gz backup-user@10.0.1.200:/data/incoming/
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-remote-secure-backup-scp-sftp",label:"Remote Secure Backup: scp, sftp",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},t=[{id:"l_10_1",routes:["m10/p1/s1"],characters:876},{id:"l_10_2",routes:["m10/p2/s1"],characters:641},{id:"l_10_3",routes:["m10/p3/s1"],characters:689},{id:"l_10_4",routes:["m10/p4/s1"],characters:560}],n={pages:e,sources:t};export{n as default,e as pages,t as sources};

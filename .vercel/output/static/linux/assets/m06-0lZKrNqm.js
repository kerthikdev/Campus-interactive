const e={"m06/overview/s1":{markdown:`# Linux Administration Masterclass — Module 6: Disk & Storage Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

Linux Disk & Storage Management involves discovering disks, creating partitions, formatting filesystems, mounting storage, managing logical volumes, designing RAID arrays, monitoring capacity, and recovering from storage failures.

In production, storage mistakes can cause **permanent data loss, application outages, database corruption, and failed deployments**. For this module, perform destructive exercises only on disposable disks or test volumes, never on your operating system's root disk.

## Complete syllabus

1. Linux storage fundamentals and architecture
2. Block devices, partitions, filesystems and mount points
3. Disk discovery with lsblk, blkid and fdisk
4. Partition tables: MBR vs GPT
5. Partition management using fdisk and parted
6. Filesystems: ext4, XFS, inode and journaling concepts
7. Creating and inspecting filesystems
8. Mounting, unmounting and /etc/fstab
9. LVM: PV, VG, LV and storage expansion
10. LVM snapshots and recovery considerations
11. RAID levels, mdadm and fault tolerance
12. Storage monitoring: df, du, lsblk, iostat
13. Inode exhaustion, deleted files and I/O bottlenecks
14. AWS EBS storage management
15. Production troubleshooting and incident response
16. Hands-on labs, interviews and final capstone
`,html:`<h3 id="theory-linux-administration-masterclass-module-6-disk-storage-management">Linux Administration Masterclass — Module 6: Disk &amp; Storage Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE</p>
<p>Linux Disk &amp; Storage Management involves discovering disks, creating partitions, formatting filesystems, mounting storage, managing logical volumes, designing RAID arrays, monitoring capacity, and recovering from storage failures.</p>
<p>In production, storage mistakes can cause <strong>permanent data loss, application outages, database corruption, and failed deployments</strong>. For this module, perform destructive exercises only on disposable disks or test volumes, never on your operating system&#39;s root disk.</p>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li>Linux storage fundamentals and architecture</li>
<li>Block devices, partitions, filesystems and mount points</li>
<li>Disk discovery with lsblk, blkid and fdisk</li>
<li>Partition tables: MBR vs GPT</li>
<li>Partition management using fdisk and parted</li>
<li>Filesystems: ext4, XFS, inode and journaling concepts</li>
<li>Creating and inspecting filesystems</li>
<li>Mounting, unmounting and /etc/fstab</li>
<li>LVM: PV, VG, LV and storage expansion</li>
<li>LVM snapshots and recovery considerations</li>
<li>RAID levels, mdadm and fault tolerance</li>
<li>Storage monitoring: df, du, lsblk, iostat</li>
<li>Inode exhaustion, deleted files and I/O bottlenecks</li>
<li>AWS EBS storage management</li>
<li>Production troubleshooting and incident response</li>
<li>Hands-on labs, interviews and final capstone</li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-6-disk-storage-management",label:"Linux Administration Masterclass — Module 6: Disk & Storage Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m06/p1/s1":{markdown:`## 1. Linux storage fundamentals

Before learning commands, understand the layers between an application and a physical or virtual disk.

| Storage layer | Role or example |
| --- | --- |
| Application | Database, web server and application files |
| Linux Virtual Filesystem (VFS) | Common filesystem interface for applications |
| Filesystem | ext4, XFS, Btrfs and others |
| Volume / partition layer | LVM logical volume, partition or RAID device |
| Linux block layer | I/O scheduling and block-device operations |
| Storage device | EBS volume, NVMe SSD, SATA disk or virtual disk |

Conceptual model: actual storage stacks can combine partitions, RAID, LVM, encryption and other device-mapper layers in different orders.

### 1.1 Disk vs partition vs filesystem vs mount point

| Concept        | Explanation                                          | Example             |
| -------------- | ---------------------------------------------------- | ------------------- |
| Disk           | Physical or virtual block device                     | \`/dev/nvme1n1\`      |
| Partition      | Defined region of a disk                             | \`/dev/nvme1n1p1\`    |
| Filesystem     | Structure organizing files and directories           | XFS, ext4           |
| Mount point    | Directory where a filesystem becomes accessible      | \`/data\`             |
| Logical volume | Virtual block device provided by LVM                 | \`/dev/vgdata/lvapp\` |
| RAID array     | Storage device combining multiple underlying devices | \`/dev/md0\`          |

A filesystem can be created directly on a disk, partition, logical volume, or RAID device. Partitioning is common but not always required.
`,html:`<h3 id="theory-1-linux-storage-fundamentals">1. Linux storage fundamentals</h3><p>Before learning commands, understand the layers between an application and a physical or virtual disk.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Storage layer</th>
<th>Role or example</th>
</tr>
</thead>
<tbody><tr>
<td>Application</td>
<td>Database, web server and application files</td>
</tr>
<tr>
<td>Linux Virtual Filesystem (VFS)</td>
<td>Common filesystem interface for applications</td>
</tr>
<tr>
<td>Filesystem</td>
<td>ext4, XFS, Btrfs and others</td>
</tr>
<tr>
<td>Volume / partition layer</td>
<td>LVM logical volume, partition or RAID device</td>
</tr>
<tr>
<td>Linux block layer</td>
<td>I/O scheduling and block-device operations</td>
</tr>
<tr>
<td>Storage device</td>
<td>EBS volume, NVMe SSD, SATA disk or virtual disk</td>
</tr>
</tbody></table>
</div>
<p>Conceptual model: actual storage stacks can combine partitions, RAID, LVM, encryption and other device-mapper layers in different orders.</p>
<h4 id="theory-1-1-disk-vs-partition-vs-filesystem-vs-mount-point">1.1 Disk vs partition vs filesystem vs mount point</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Concept</th>
<th>Explanation</th>
<th>Example</th>
</tr>
</thead>
<tbody><tr>
<td>Disk</td>
<td>Physical or virtual block device</td>
<td><code>/dev/nvme1n1</code></td>
</tr>
<tr>
<td>Partition</td>
<td>Defined region of a disk</td>
<td><code>/dev/nvme1n1p1</code></td>
</tr>
<tr>
<td>Filesystem</td>
<td>Structure organizing files and directories</td>
<td>XFS, ext4</td>
</tr>
<tr>
<td>Mount point</td>
<td>Directory where a filesystem becomes accessible</td>
<td><code>/data</code></td>
</tr>
<tr>
<td>Logical volume</td>
<td>Virtual block device provided by LVM</td>
<td><code>/dev/vgdata/lvapp</code></td>
</tr>
<tr>
<td>RAID array</td>
<td>Storage device combining multiple underlying devices</td>
<td><code>/dev/md0</code></td>
</tr>
</tbody></table>
</div>
<p>A filesystem can be created directly on a disk, partition, logical volume, or RAID device. Partitioning is common but not always required.</p>
`,headings:[{id:"theory-1-linux-storage-fundamentals",label:"1. Linux storage fundamentals",depth:2},{id:"theory-1-1-disk-vs-partition-vs-filesystem-vs-mount-point",label:"1.1 Disk vs partition vs filesystem vs mount point",depth:3}]},"m06/p1/s2":{markdown:`### 1.2 Linux device naming

Common examples:

\`\`\`text
/dev/sda          SATA/SCSI-style disk
/dev/sda1         First partition
/dev/nvme0n1      NVMe namespace
/dev/nvme0n1p1    First NVMe partition
/dev/vdb          Virtio block device
/dev/md0          Software RAID device
/dev/mapper/...   Device-mapper device
\`\`\`

Device names can change between boots or attachment events. For persistent mounts, UUIDs and other stable identifiers are generally preferable.
`,html:`<h3 id="theory-1-2-linux-device-naming">1.2 Linux device naming</h3><p>Common examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/dev/sda          SATA/SCSI-style disk
/dev/sda1         First partition
/dev/nvme0n1      NVMe namespace
/dev/nvme0n1p1    First NVMe partition
/dev/vdb          Virtio block device
/dev/md0          Software RAID device
/dev/mapper/...   Device-mapper device
</code></pre></figure>
<p>Device names can change between boots or attachment events. For persistent mounts, UUIDs and other stable identifiers are generally preferable.</p>
`,headings:[{id:"theory-1-2-linux-device-naming",label:"1.2 Linux device naming",depth:3}]},"m06/p2/s1":{markdown:`## 2. Discover disks and storage devices

The first rule of storage administration is to identify the correct device before changing it.

### 2.1 \`lsblk\`

\`\`\`bash
lsblk
\`\`\`

Illustrative output:

\`\`\`text
NAME         MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS
nvme0n1      259:0    0  30G  0 disk
├─nvme0n1p1  259:1    0  29G  0 part /
└─nvme0n1p2  259:2    0   1G  0 part /boot
nvme1n1      259:3    0  20G  0 disk
\`\`\`

Interpretation:

- \`nvme0n1\` is a disk containing mounted partitions.
- \`nvme1n1\` is another disk, shown without partitions.
- \`TYPE\` identifies disks, partitions, LVM devices, and other block-device types.
- \`MOUNTPOINTS\` identifies current mount locations.

Useful commands:

\`\`\`bash
lsblk -f
lsblk -o NAME,SIZE,TYPE,FSTYPE,UUID,MOUNTPOINTS
lsblk -p
\`\`\`

\`lsblk -f\` shows filesystem types and UUIDs where available.
`,html:`<h3 id="theory-2-discover-disks-and-storage-devices">2. Discover disks and storage devices</h3><p>The first rule of storage administration is to identify the correct device before changing it.</p>
<h4 id="theory-2-1-lsblk">2.1 <code>lsblk</code></h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk
</code></pre></figure>
<p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>NAME         MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS
nvme0n1      259:0    0  30G  0 disk
├─nvme0n1p1  259:1    0  29G  0 part /
└─nvme0n1p2  259:2    0   1G  0 part /boot
nvme1n1      259:3    0  20G  0 disk
</code></pre></figure>
<p>Interpretation:</p>
<ul>
<li><code>nvme0n1</code> is a disk containing mounted partitions.</li>
<li><code>nvme1n1</code> is another disk, shown without partitions.</li>
<li><code>TYPE</code> identifies disks, partitions, LVM devices, and other block-device types.</li>
<li><code>MOUNTPOINTS</code> identifies current mount locations.</li>
</ul>
<p>Useful commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
lsblk -o NAME,SIZE,TYPE,FSTYPE,UUID,MOUNTPOINTS
lsblk -p
</code></pre></figure>
<p><code>lsblk -f</code> shows filesystem types and UUIDs where available.</p>
`,headings:[{id:"theory-2-discover-disks-and-storage-devices",label:"2. Discover disks and storage devices",depth:2},{id:"theory-2-1-lsblk",label:"2.1 lsblk",depth:3}]},"m06/p2/s2":{markdown:'### 2.2 `blkid`\n\n```bash\nsudo blkid\n```\n\nExample:\n\n```text\n/dev/nvme1n1p1: UUID="..." TYPE="xfs" PARTUUID="..."\n```\n\n`UUID` identifies a filesystem, while `PARTUUID` identifies a partition. They are not interchangeable concepts.\n',html:`<h3 id="theory-2-2-blkid">2.2 <code>blkid</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo blkid
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/dev/nvme1n1p1: UUID=&quot;...&quot; TYPE=&quot;xfs&quot; PARTUUID=&quot;...&quot;
</code></pre></figure>
<p><code>UUID</code> identifies a filesystem, while <code>PARTUUID</code> identifies a partition. They are not interchangeable concepts.</p>
`,headings:[{id:"theory-2-2-blkid",label:"2.2 blkid",depth:3}]},"m06/p2/s3":{markdown:"### 2.3 `fdisk -l`\n\n```bash\nsudo fdisk -l\n```\n\nShows disk geometry, partition tables and partition information.\n",html:`<h3 id="theory-2-3-fdisk-l">2.3 <code>fdisk -l</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk -l
</code></pre></figure>
<p>Shows disk geometry, partition tables and partition information.</p>
`,headings:[{id:"theory-2-3-fdisk-l",label:"2.3 fdisk -l",depth:3}]},"m06/p2/s4":{markdown:"### 2.4 `findmnt`\n\n```bash\nfindmnt\n```\n\nInspect the filesystem containing a specific path:\n\n```bash\nfindmnt -T /var/log\n```\n\nThis is particularly useful when diagnosing which mounted volume contains an application's data.\n",html:`<h3 id="theory-2-4-findmnt">2.4 <code>findmnt</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt
</code></pre></figure>
<p>Inspect the filesystem containing a specific path:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -T /var/log
</code></pre></figure>
<p>This is particularly useful when diagnosing which mounted volume contains an application&#39;s data.</p>
`,headings:[{id:"theory-2-4-findmnt",label:"2.4 findmnt",depth:3}]},"m06/p2/s5":{markdown:`### 2.5 \`wipefs\` — inspect signatures

Read-only inspection:

\`\`\`bash
sudo wipefs -n /dev/nvme1n1
\`\`\`

This displays recognized filesystem, RAID, or partition-table signatures without erasing them.

Do not use \`wipefs -a\` casually: it removes signatures and can make existing storage inaccessible.
`,html:`<h3 id="theory-2-5-wipefs-inspect-signatures">2.5 <code>wipefs</code> — inspect signatures</h3><p>Read-only inspection:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo wipefs -n /dev/nvme1n1
</code></pre></figure>
<p>This displays recognized filesystem, RAID, or partition-table signatures without erasing them.</p>
<p>Do not use <code>wipefs -a</code> casually: it removes signatures and can make existing storage inaccessible.</p>
`,headings:[{id:"theory-2-5-wipefs-inspect-signatures",label:"2.5 wipefs — inspect signatures",depth:3}]},"m06/p3/s1":{markdown:`## 3. Partition tables — MBR vs GPT

A partition table describes how a disk is divided into partitions.

Two important formats are MBR and GPT.

| Feature                 | MBR                                                 | GPT                                   |
| ----------------------- | --------------------------------------------------- | ------------------------------------- |
| Partitioning scheme     | Legacy                                              | Modern                                |
| Large disks             | Commonly limited around 2 TiB with 512-byte sectors | Supports much larger disks            |
| Partition entries       | Typically four primary entries                      | Usually many more                     |
| Metadata redundancy     | Limited                                             | Primary and backup GPT headers/tables |
| Integrity checks        | No comparable GPT CRC design                        | CRC-protected metadata                |
| Common boot association | Legacy BIOS                                         | UEFI, though other combinations exist |

**Recommendation:** Use GPT for most new Linux data disks unless compatibility requirements dictate otherwise.

### 3.1 What happens when creating a partition?

Partitioning modifies disk metadata that describes regions of a block device.

It does not automatically create a filesystem.

Typical sequence:

\`\`\`text
Disk
  ↓
Partition table
  ↓
Partition
  ↓
Filesystem
  ↓
Mount point
\`\`\`

If the disk is already in use, changing partition metadata can damage data or prevent the system from booting.
`,html:`<h3 id="theory-3-partition-tables-mbr-vs-gpt">3. Partition tables — MBR vs GPT</h3><p>A partition table describes how a disk is divided into partitions.</p>
<p>Two important formats are MBR and GPT.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Feature</th>
<th>MBR</th>
<th>GPT</th>
</tr>
</thead>
<tbody><tr>
<td>Partitioning scheme</td>
<td>Legacy</td>
<td>Modern</td>
</tr>
<tr>
<td>Large disks</td>
<td>Commonly limited around 2 TiB with 512-byte sectors</td>
<td>Supports much larger disks</td>
</tr>
<tr>
<td>Partition entries</td>
<td>Typically four primary entries</td>
<td>Usually many more</td>
</tr>
<tr>
<td>Metadata redundancy</td>
<td>Limited</td>
<td>Primary and backup GPT headers/tables</td>
</tr>
<tr>
<td>Integrity checks</td>
<td>No comparable GPT CRC design</td>
<td>CRC-protected metadata</td>
</tr>
<tr>
<td>Common boot association</td>
<td>Legacy BIOS</td>
<td>UEFI, though other combinations exist</td>
</tr>
</tbody></table>
</div>
<p><strong>Recommendation:</strong> Use GPT for most new Linux data disks unless compatibility requirements dictate otherwise.</p>
<h4 id="theory-3-1-what-happens-when-creating-a-partition">3.1 What happens when creating a partition?</h4><p>Partitioning modifies disk metadata that describes regions of a block device.</p>
<p>It does not automatically create a filesystem.</p>
<p>Typical sequence:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Disk
  ↓
Partition table
  ↓
Partition
  ↓
Filesystem
  ↓
Mount point
</code></pre></figure>
<p>If the disk is already in use, changing partition metadata can damage data or prevent the system from booting.</p>
`,headings:[{id:"theory-3-partition-tables-mbr-vs-gpt",label:"3. Partition tables — MBR vs GPT",depth:2},{id:"theory-3-1-what-happens-when-creating-a-partition",label:"3.1 What happens when creating a partition?",depth:3}]},"m06/p4/s1":{markdown:"## 4. Partition management with `fdisk`\n\n`fdisk` is an interactive partition-management utility.\n\n### 4.1 Inspect a disk\n\n```bash\nsudo fdisk -l /dev/nvme1n1\n```\n",html:`<h3 id="theory-4-partition-management-with-fdisk">4. Partition management with <code>fdisk</code></h3><p><code>fdisk</code> is an interactive partition-management utility.</p>
<h4 id="theory-4-1-inspect-a-disk">4.1 Inspect a disk</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk -l /dev/nvme1n1
</code></pre></figure>
`,headings:[{id:"theory-4-partition-management-with-fdisk",label:"4. Partition management with fdisk",depth:2},{id:"theory-4-1-inspect-a-disk",label:"4.1 Inspect a disk",depth:3}]},"m06/p4/s2":{markdown:"### 4.2 Create a partition — disposable disk only\n\n**Warning:** The following workflow modifies a disk. Use it only on a verified empty lab disk.\n\n```text\nsudo fdisk /dev/nvme1n1\n```\n\nTypical interactive choices:\n\n| Key | Function                             |\n| --- | ------------------------------------ |\n| `p` | Print partition table                |\n| `g` | Create GPT partition table           |\n| `n` | Create new partition                 |\n| `d` | Delete partition                     |\n| `t` | Change partition type                |\n| `w` | Write changes to disk                |\n| `q` | Quit without writing pending changes |\n\nExample workflow for an empty disk:\n\n1. Enter `p` to inspect.\n2. Enter `g` to create a GPT partition table, only if the disk is intentionally disposable.\n3. Enter `n` to create a partition.\n4. Accept or specify partition boundaries.\n5. Enter `p` to review.\n6. Enter `w` to commit.\n\nThe `g` action replaces the existing partition table. Never run it on a disk containing data you need.\n\nAfter writing, verify:\n\n```bash\nlsblk -f\n```\n\nIf the kernel cannot reread the partition table because the disk is busy, investigate before proceeding. Do not force changes on a mounted production disk.\n",html:`<h3 id="theory-4-2-create-a-partition-disposable-disk-only">4.2 Create a partition — disposable disk only</h3><p><strong>Warning:</strong> The following workflow modifies a disk. Use it only on a verified empty lab disk.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fdisk /dev/nvme1n1
</code></pre></figure>
<p>Typical interactive choices:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Key</th>
<th>Function</th>
</tr>
</thead>
<tbody><tr>
<td><code>p</code></td>
<td>Print partition table</td>
</tr>
<tr>
<td><code>g</code></td>
<td>Create GPT partition table</td>
</tr>
<tr>
<td><code>n</code></td>
<td>Create new partition</td>
</tr>
<tr>
<td><code>d</code></td>
<td>Delete partition</td>
</tr>
<tr>
<td><code>t</code></td>
<td>Change partition type</td>
</tr>
<tr>
<td><code>w</code></td>
<td>Write changes to disk</td>
</tr>
<tr>
<td><code>q</code></td>
<td>Quit without writing pending changes</td>
</tr>
</tbody></table>
</div>
<p>Example workflow for an empty disk:</p>
<ol>
<li>Enter <code>p</code> to inspect.</li>
<li>Enter <code>g</code> to create a GPT partition table, only if the disk is intentionally disposable.</li>
<li>Enter <code>n</code> to create a partition.</li>
<li>Accept or specify partition boundaries.</li>
<li>Enter <code>p</code> to review.</li>
<li>Enter <code>w</code> to commit.</li>
</ol>
<p>The <code>g</code> action replaces the existing partition table. Never run it on a disk containing data you need.</p>
<p>After writing, verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
</code></pre></figure>
<p>If the kernel cannot reread the partition table because the disk is busy, investigate before proceeding. Do not force changes on a mounted production disk.</p>
`,headings:[{id:"theory-4-2-create-a-partition-disposable-disk-only",label:"4.2 Create a partition — disposable disk only",depth:3}]},"m06/p5/s1":{markdown:"## 5. Partition management with `parted`\n\n`parted` is useful for scripted or interactive partition operations.\n\nInspect:\n\n```bash\nsudo parted /dev/nvme1n1 print\n```\n\nFor an empty disposable lab disk, create GPT metadata and a partition:\n\n```text\nsudo parted -s /dev/nvme1n1 mklabel gpt\nsudo parted -s -a optimal /dev/nvme1n1 mkpart primary 1MiB 100%\n```\n\nVerify:\n\n```bash\nlsblk /dev/nvme1n1\n```\n\nThe resulting partition will typically be:\n\n```text\n/dev/nvme1n1p1\n```\n\nThe `mklabel` command is destructive to existing partition metadata.\n\n### `fdisk` vs `parted`\n\n| Tool        | Strength                                 |\n| ----------- | ---------------------------------------- |\n| `fdisk`     | Familiar interactive partition editing   |\n| `parted`    | Convenient scripted partition operations |\n| `lsblk`     | Safe discovery and verification          |\n| `blkid`     | Filesystem identity and metadata         |\n| `wipefs -n` | Non-destructive signature inspection     |\n",html:`<h3 id="theory-5-partition-management-with-parted">5. Partition management with <code>parted</code></h3><p><code>parted</code> is useful for scripted or interactive partition operations.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo parted /dev/nvme1n1 print
</code></pre></figure>
<p>For an empty disposable lab disk, create GPT metadata and a partition:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo parted -s /dev/nvme1n1 mklabel gpt
sudo parted -s -a optimal /dev/nvme1n1 mkpart primary 1MiB 100%
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk /dev/nvme1n1
</code></pre></figure>
<p>The resulting partition will typically be:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/dev/nvme1n1p1
</code></pre></figure>
<p>The <code>mklabel</code> command is destructive to existing partition metadata.</p>
<h4 id="theory-fdisk-vs-parted"><code>fdisk</code> vs <code>parted</code></h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Tool</th>
<th>Strength</th>
</tr>
</thead>
<tbody><tr>
<td><code>fdisk</code></td>
<td>Familiar interactive partition editing</td>
</tr>
<tr>
<td><code>parted</code></td>
<td>Convenient scripted partition operations</td>
</tr>
<tr>
<td><code>lsblk</code></td>
<td>Safe discovery and verification</td>
</tr>
<tr>
<td><code>blkid</code></td>
<td>Filesystem identity and metadata</td>
</tr>
<tr>
<td><code>wipefs -n</code></td>
<td>Non-destructive signature inspection</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-5-partition-management-with-parted",label:"5. Partition management with parted",depth:2},{id:"theory-fdisk-vs-parted",label:"fdisk vs parted",depth:3}]},"m06/p6/s1":{markdown:`## 6. Linux filesystems — ext4 and XFS

A filesystem organizes data into files, directories, metadata, and allocation structures.

Two common Linux filesystems are ext4 and XFS.

### ext4

Mature, general-purpose journaling filesystem widely used on Linux.

Supports online growth and offline shrinking with appropriate tools.
`,html:`<h3 id="theory-6-linux-filesystems-ext4-and-xfs">6. Linux filesystems — ext4 and XFS</h3><p>A filesystem organizes data into files, directories, metadata, and allocation structures.</p>
<p>Two common Linux filesystems are ext4 and XFS.</p>
<h4 id="theory-ext4">ext4</h4><p>Mature, general-purpose journaling filesystem widely used on Linux.</p>
<p>Supports online growth and offline shrinking with appropriate tools.</p>
`,headings:[{id:"theory-6-linux-filesystems-ext4-and-xfs",label:"6. Linux filesystems — ext4 and XFS",depth:2},{id:"theory-ext4",label:"ext4",depth:3}]},"m06/p6/s2":{markdown:`### XFS

High-performance journaling filesystem suited to many large filesystems and concurrent workloads.

Supports online growth but not supported shrinking in normal Linux administration.
`,html:`<h3 id="theory-xfs">XFS</h3><p>High-performance journaling filesystem suited to many large filesystems and concurrent workloads.</p>
<p>Supports online growth but not supported shrinking in normal Linux administration.</p>
`,headings:[{id:"theory-xfs",label:"XFS",depth:3}]},"m06/p6/s3":{markdown:`### 6.1 ext4 vs XFS

| Feature                   | ext4              | XFS                     |
| ------------------------- | ----------------- | ----------------------- |
| Journaling                | Yes               | Yes                     |
| Online expansion          | Yes               | Yes                     |
| Shrinking                 | Supported offline | Not generally supported |
| General-purpose workloads | Excellent         | Excellent               |
| Large-scale parallel I/O  | Good              | Often advantageous      |
| Repair tool               | \`e2fsck\`          | \`xfs_repair\`            |
| Common growth tool        | \`resize2fs\`       | \`xfs_growfs\`            |

Performance depends on workload, hardware, filesystem configuration, and access patterns. XFS is not universally faster than ext4.
`,html:`<h3 id="theory-6-1-ext4-vs-xfs">6.1 ext4 vs XFS</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Feature</th>
<th>ext4</th>
<th>XFS</th>
</tr>
</thead>
<tbody><tr>
<td>Journaling</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Online expansion</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Shrinking</td>
<td>Supported offline</td>
<td>Not generally supported</td>
</tr>
<tr>
<td>General-purpose workloads</td>
<td>Excellent</td>
<td>Excellent</td>
</tr>
<tr>
<td>Large-scale parallel I/O</td>
<td>Good</td>
<td>Often advantageous</td>
</tr>
<tr>
<td>Repair tool</td>
<td><code>e2fsck</code></td>
<td><code>xfs_repair</code></td>
</tr>
<tr>
<td>Common growth tool</td>
<td><code>resize2fs</code></td>
<td><code>xfs_growfs</code></td>
</tr>
</tbody></table>
</div>
<p>Performance depends on workload, hardware, filesystem configuration, and access patterns. XFS is not universally faster than ext4.</p>
`,headings:[{id:"theory-6-1-ext4-vs-xfs",label:"6.1 ext4 vs XFS",depth:3}]},"m06/p6/s4":{markdown:`### 6.2 Create an ext4 filesystem

On a disposable partition:

\`\`\`text
sudo mkfs.ext4 /dev/nvme1n1p1
\`\`\`
`,html:`<h3 id="theory-6-2-create-an-ext4-filesystem">6.2 Create an ext4 filesystem</h3><p>On a disposable partition:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkfs.ext4 /dev/nvme1n1p1
</code></pre></figure>
`,headings:[{id:"theory-6-2-create-an-ext4-filesystem",label:"6.2 Create an ext4 filesystem",depth:3}]},"m06/p6/s5":{markdown:`### 6.3 Create an XFS filesystem

Alternatively, on that same disposable partition:

\`\`\`text
sudo mkfs.xfs /dev/nvme1n1p1
\`\`\`

Choose **one** filesystem. Do not execute both commands on a partition containing data you want to keep.
`,html:`<h3 id="theory-6-3-create-an-xfs-filesystem">6.3 Create an XFS filesystem</h3><p>Alternatively, on that same disposable partition:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkfs.xfs /dev/nvme1n1p1
</code></pre></figure>
<p>Choose <strong>one</strong> filesystem. Do not execute both commands on a partition containing data you want to keep.</p>
`,headings:[{id:"theory-6-3-create-an-xfs-filesystem",label:"6.3 Create an XFS filesystem",depth:3}]},"m06/p6/s6":{markdown:`### 6.4 Filesystem metadata

Inspect ext4:

\`\`\`bash
sudo tune2fs -l /dev/nvme1n1p1
\`\`\`

Inspect XFS after mounting:

\`\`\`bash
xfs_info /data
\`\`\`
`,html:`<h3 id="theory-6-4-filesystem-metadata">6.4 Filesystem metadata</h3><p>Inspect ext4:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tune2fs -l /dev/nvme1n1p1
</code></pre></figure>
<p>Inspect XFS after mounting:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>xfs_info /data
</code></pre></figure>
`,headings:[{id:"theory-6-4-filesystem-metadata",label:"6.4 Filesystem metadata",depth:3}]},"m06/p6/s7":{markdown:`### 6.5 What is journaling?

Journaling records selected filesystem metadata changes so that the filesystem can recover its structural consistency more efficiently after certain crashes.

It does **not** guarantee that the latest application data was committed or that databases will be consistent without their own durability mechanisms.

Journaling is not a backup system.
`,html:`<h3 id="theory-6-5-what-is-journaling">6.5 What is journaling?</h3><p>Journaling records selected filesystem metadata changes so that the filesystem can recover its structural consistency more efficiently after certain crashes.</p>
<p>It does <strong>not</strong> guarantee that the latest application data was committed or that databases will be consistent without their own durability mechanisms.</p>
<p>Journaling is not a backup system.</p>
`,headings:[{id:"theory-6-5-what-is-journaling",label:"6.5 What is journaling?",depth:3}]},"m06/p7/s1":{markdown:`## 7. Mounting and unmounting

A filesystem must normally be mounted into the directory tree before applications can access its files.

### 7.1 Create a mount point

\`\`\`bash
sudo mkdir -p /data
\`\`\`
`,html:`<h3 id="theory-7-mounting-and-unmounting">7. Mounting and unmounting</h3><p>A filesystem must normally be mounted into the directory tree before applications can access its files.</p>
<h4 id="theory-7-1-create-a-mount-point">7.1 Create a mount point</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /data
</code></pre></figure>
`,headings:[{id:"theory-7-mounting-and-unmounting",label:"7. Mounting and unmounting",depth:2},{id:"theory-7-1-create-a-mount-point",label:"7.1 Create a mount point",depth:3}]},"m06/p7/s2":{markdown:`### 7.2 Mount a filesystem

Assuming the disposable partition already contains a valid filesystem:

\`\`\`text
sudo mount /dev/nvme1n1p1 /data
\`\`\`

Verify:

\`\`\`bash
findmnt /data
df -h /data
\`\`\`
`,html:`<h3 id="theory-7-2-mount-a-filesystem">7.2 Mount a filesystem</h3><p>Assuming the disposable partition already contains a valid filesystem:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mount /dev/nvme1n1p1 /data
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt /data
df -h /data
</code></pre></figure>
`,headings:[{id:"theory-7-2-mount-a-filesystem",label:"7.2 Mount a filesystem",depth:3}]},"m06/p7/s3":{markdown:"### 7.3 Unmount\n\n```text\nsudo umount /data\n```\n\nThe command is `umount`, not `unmount`.\n\nIf the filesystem is busy, investigate:\n\n```bash\nsudo fuser -vm /data\n```\n\nOr:\n\n```bash\nsudo lsof +f -- /data\n```\n\nDo not force an unmount while applications are actively writing important data.\n",html:`<h3 id="theory-7-3-unmount">7.3 Unmount</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo umount /data
</code></pre></figure>
<p>The command is <code>umount</code>, not <code>unmount</code>.</p>
<p>If the filesystem is busy, investigate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo fuser -vm /data
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lsof +f -- /data
</code></pre></figure>
<p>Do not force an unmount while applications are actively writing important data.</p>
`,headings:[{id:"theory-7-3-unmount",label:"7.3 Unmount",depth:3}]},"m06/p7/s4":{markdown:`### 7.4 Temporary vs persistent mounting

A manual mount may not survive a reboot.

Persistent mounts are commonly configured through \`/etc/fstab\` or systemd mount units.
`,html:`<h3 id="theory-7-4-temporary-vs-persistent-mounting">7.4 Temporary vs persistent mounting</h3><p>A manual mount may not survive a reboot.</p>
<p>Persistent mounts are commonly configured through <code>/etc/fstab</code> or systemd mount units.</p>
`,headings:[{id:"theory-7-4-temporary-vs-persistent-mounting",label:"7.4 Temporary vs persistent mounting",depth:3}]},"m06/p8/s1":{markdown:"## 8. `/etc/fstab` — persistent mounts\n\n`/etc/fstab` describes filesystems that may be mounted automatically or through system utilities.\n\nExample:\n\n```text\nUUID=11111111-2222-3333-4444-555555555555 /data xfs defaults,nofail 0 0\n```\n\nThe UUID above is illustrative. Use the real UUID from your own filesystem.\n\n### 8.1 Understand the six fields\n\n| Field       | Meaning                          |\n| ----------- | -------------------------------- |\n| Device      | UUID, label or device path       |\n| Mount point | Directory where mounted          |\n| Filesystem  | `ext4`, `xfs`, etc.              |\n| Options     | `defaults`, `nofail`, and others |\n| Dump        | Legacy dump backup setting       |\n| Pass        | Filesystem check order/setting   |\n\nFor ext4 root filesystems, the last field is commonly `1`. For additional ext4 filesystems, it may be `2`. XFS filesystems typically use `0` because `fsck.xfs` does not perform a conventional boot-time check.\n",html:`<h3 id="theory-8-etc-fstab-persistent-mounts">8. <code>/etc/fstab</code> — persistent mounts</h3><p><code>/etc/fstab</code> describes filesystems that may be mounted automatically or through system utilities.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>UUID=11111111-2222-3333-4444-555555555555 /data xfs defaults,nofail 0 0
</code></pre></figure>
<p>The UUID above is illustrative. Use the real UUID from your own filesystem.</p>
<h4 id="theory-8-1-understand-the-six-fields">8.1 Understand the six fields</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>Device</td>
<td>UUID, label or device path</td>
</tr>
<tr>
<td>Mount point</td>
<td>Directory where mounted</td>
</tr>
<tr>
<td>Filesystem</td>
<td><code>ext4</code>, <code>xfs</code>, etc.</td>
</tr>
<tr>
<td>Options</td>
<td><code>defaults</code>, <code>nofail</code>, and others</td>
</tr>
<tr>
<td>Dump</td>
<td>Legacy dump backup setting</td>
</tr>
<tr>
<td>Pass</td>
<td>Filesystem check order/setting</td>
</tr>
</tbody></table>
</div>
<p>For ext4 root filesystems, the last field is commonly <code>1</code>. For additional ext4 filesystems, it may be <code>2</code>. XFS filesystems typically use <code>0</code> because <code>fsck.xfs</code> does not perform a conventional boot-time check.</p>
`,headings:[{id:"theory-8-etc-fstab-persistent-mounts",label:"8. /etc/fstab — persistent mounts",depth:2},{id:"theory-8-1-understand-the-six-fields",label:"8.1 Understand the six fields",depth:3}]},"m06/p8/s2":{markdown:`### 8.2 Safe configuration procedure

Find the UUID:

\`\`\`bash
sudo blkid /dev/nvme1n1p1
\`\`\`

Back up fstab:

\`\`\`bash
sudo cp -a /etc/fstab /etc/fstab.bak
\`\`\`

Edit:

\`\`\`text
sudoedit /etc/fstab
\`\`\`

After editing:

\`\`\`bash
sudo systemctl daemon-reload
sudo findmnt --verify
\`\`\`

Then test the new mount entry with:

\`\`\`text
sudo mount /data
\`\`\`

Verify:

\`\`\`bash
findmnt /data
\`\`\`

For an already-mounted filesystem, unmount it safely before testing a fresh mount. Avoid using an unreviewed \`mount -a\` on production systems because it may affect multiple configured mounts.
`,html:`<h3 id="theory-8-2-safe-configuration-procedure">8.2 Safe configuration procedure</h3><p>Find the UUID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo blkid /dev/nvme1n1p1
</code></pre></figure>
<p>Back up fstab:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo cp -a /etc/fstab /etc/fstab.bak
</code></pre></figure>
<p>Edit:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudoedit /etc/fstab
</code></pre></figure>
<p>After editing:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl daemon-reload
sudo findmnt --verify
</code></pre></figure>
<p>Then test the new mount entry with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mount /data
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt /data
</code></pre></figure>
<p>For an already-mounted filesystem, unmount it safely before testing a fresh mount. Avoid using an unreviewed <code>mount -a</code> on production systems because it may affect multiple configured mounts.</p>
`,headings:[{id:"theory-8-2-safe-configuration-procedure",label:"8.2 Safe configuration procedure",depth:3}]},"m06/p8/s3":{markdown:"### 8.3 Important mount options\n\n| Option    | Meaning                                                    |\n| --------- | ---------------------------------------------------------- |\n| `ro`      | Read-only                                                  |\n| `rw`      | Read-write                                                 |\n| `noexec`  | Restrict direct execution from filesystem                  |\n| `nosuid`  | Ignore setuid/setgid effects                               |\n| `nodev`   | Do not interpret device files as devices                   |\n| `nofail`  | Avoid treating absence of mount as a fatal boot dependency |\n| `noatime` | Disable normal access-time updates                         |\n| `discard` | Request discard/TRIM behavior where supported              |\n\n`noexec` is a defense-in-depth control, not a complete guarantee that readable code cannot be interpreted or executed through other mechanisms.\n\n**Production warning:** An incorrect `/etc/fstab` entry can cause boot delays, emergency mode, or unavailable application storage. For optional cloud data volumes, `nofail` and suitable systemd timeout options may be appropriate, but an application that requires the volume must not start before its storage is available.\n",html:`<h3 id="theory-8-3-important-mount-options">8.3 Important mount options</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Option</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>ro</code></td>
<td>Read-only</td>
</tr>
<tr>
<td><code>rw</code></td>
<td>Read-write</td>
</tr>
<tr>
<td><code>noexec</code></td>
<td>Restrict direct execution from filesystem</td>
</tr>
<tr>
<td><code>nosuid</code></td>
<td>Ignore setuid/setgid effects</td>
</tr>
<tr>
<td><code>nodev</code></td>
<td>Do not interpret device files as devices</td>
</tr>
<tr>
<td><code>nofail</code></td>
<td>Avoid treating absence of mount as a fatal boot dependency</td>
</tr>
<tr>
<td><code>noatime</code></td>
<td>Disable normal access-time updates</td>
</tr>
<tr>
<td><code>discard</code></td>
<td>Request discard/TRIM behavior where supported</td>
</tr>
</tbody></table>
</div>
<p><code>noexec</code> is a defense-in-depth control, not a complete guarantee that readable code cannot be interpreted or executed through other mechanisms.</p>
<p><strong>Production warning:</strong> An incorrect <code>/etc/fstab</code> entry can cause boot delays, emergency mode, or unavailable application storage. For optional cloud data volumes, <code>nofail</code> and suitable systemd timeout options may be appropriate, but an application that requires the volume must not start before its storage is available.</p>
`,headings:[{id:"theory-8-3-important-mount-options",label:"8.3 Important mount options",depth:3}]},"m06/p9/s1":{markdown:`## 9. LVM — Logical Volume Manager

LVM provides a flexible storage abstraction that allows administrators to allocate, expand, and manage logical storage without depending directly on fixed partition boundaries.

### 9.1 Why use LVM?

Imagine an application initially needs 20 GiB of storage. Six months later, it needs 100 GiB.

With LVM, you can potentially add capacity to a volume group and expand a logical volume without rebuilding the application filesystem.

LVM also supports snapshots, multiple physical volumes, and other storage layouts.
`,html:`<h3 id="theory-9-lvm-logical-volume-manager">9. LVM — Logical Volume Manager</h3><p>LVM provides a flexible storage abstraction that allows administrators to allocate, expand, and manage logical storage without depending directly on fixed partition boundaries.</p>
<h4 id="theory-9-1-why-use-lvm">9.1 Why use LVM?</h4><p>Imagine an application initially needs 20 GiB of storage. Six months later, it needs 100 GiB.</p>
<p>With LVM, you can potentially add capacity to a volume group and expand a logical volume without rebuilding the application filesystem.</p>
<p>LVM also supports snapshots, multiple physical volumes, and other storage layouts.</p>
`,headings:[{id:"theory-9-lvm-logical-volume-manager",label:"9. LVM — Logical Volume Manager",depth:2},{id:"theory-9-1-why-use-lvm",label:"9.1 Why use LVM?",depth:3}]},"m06/p9/s2":{markdown:`### 9.2 LVM architecture

\`\`\`text
Lab disk /dev/sdb -> PV 1 --+
                           +-> VG vgdata -> LV lvapp -> filesystem /app
Lab disk /dev/sdc -> PV 2 --+             -> LV lvlogs -> filesystem /logs
\`\`\`

The physical volumes contribute storage extents to the volume group; logical volumes allocate from that pool.
`,html:`<h3 id="theory-9-2-lvm-architecture">9.2 LVM architecture</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Lab disk /dev/sdb -&gt; PV 1 --+
                           +-&gt; VG vgdata -&gt; LV lvapp -&gt; filesystem /app
Lab disk /dev/sdc -&gt; PV 2 --+             -&gt; LV lvlogs -&gt; filesystem /logs
</code></pre></figure>
<p>The physical volumes contribute storage extents to the volume group; logical volumes allocate from that pool.</p>
`,headings:[{id:"theory-9-2-lvm-architecture",label:"9.2 LVM architecture",depth:3}]},"m06/p9/s3":{markdown:`### 9.3 The three LVM components

| Component       | Abbreviation | Purpose                                  |
| --------------- | ------------ | ---------------------------------------- |
| Physical Volume | PV           | Disk or partition initialized for LVM    |
| Volume Group    | VG           | Storage pool formed from PVs             |
| Logical Volume  | LV           | Allocated virtual block device from a VG |
`,html:`<h3 id="theory-9-3-the-three-lvm-components">9.3 The three LVM components</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Abbreviation</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>Physical Volume</td>
<td>PV</td>
<td>Disk or partition initialized for LVM</td>
</tr>
<tr>
<td>Volume Group</td>
<td>VG</td>
<td>Storage pool formed from PVs</td>
</tr>
<tr>
<td>Logical Volume</td>
<td>LV</td>
<td>Allocated virtual block device from a VG</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-9-3-the-three-lvm-components",label:"9.3 The three LVM components",depth:3}]},"m06/p9/s4":{markdown:`### 9.4 Inspect existing LVM storage

\`\`\`bash
sudo pvs
sudo vgs
sudo lvs
\`\`\`

Detailed views:

\`\`\`bash
sudo pvdisplay
sudo vgdisplay
sudo lvdisplay
\`\`\`

Inspect the relationship to block devices:

\`\`\`bash
lsblk -f
\`\`\`
`,html:`<h3 id="theory-9-4-inspect-existing-lvm-storage">9.4 Inspect existing LVM storage</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pvs
sudo vgs
sudo lvs
</code></pre></figure>
<p>Detailed views:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pvdisplay
sudo vgdisplay
sudo lvdisplay
</code></pre></figure>
<p>Inspect the relationship to block devices:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
</code></pre></figure>
`,headings:[{id:"theory-9-4-inspect-existing-lvm-storage",label:"9.4 Inspect existing LVM storage",depth:3}]},"m06/p9/s5":{markdown:`### 9.5 Create an LVM volume — disposable lab disk only

Assume \`/dev/sdb\` is a verified, unused lab disk. The following commands destroy or replace existing storage metadata on the selected device.

Initialize the physical volume:

\`\`\`text
sudo pvcreate /dev/sdb
\`\`\`

Create a volume group:

\`\`\`text
sudo vgcreate vgdata /dev/sdb
\`\`\`

Create a 5 GiB logical volume:

\`\`\`text
sudo lvcreate -L 5G -n lvapp vgdata
\`\`\`

Verify:

\`\`\`bash
sudo pvs
sudo vgs
sudo lvs
\`\`\`

Create an ext4 filesystem:

\`\`\`text
sudo mkfs.ext4 /dev/vgdata/lvapp
\`\`\`

Mount:

\`\`\`text
sudo mkdir -p /mnt/lvm-lab
sudo mount /dev/vgdata/lvapp /mnt/lvm-lab
\`\`\`

Verify:

\`\`\`bash
findmnt /mnt/lvm-lab
df -h /mnt/lvm-lab
\`\`\`
`,html:`<h3 id="theory-9-5-create-an-lvm-volume-disposable-lab-disk-only">9.5 Create an LVM volume — disposable lab disk only</h3><p>Assume <code>/dev/sdb</code> is a verified, unused lab disk. The following commands destroy or replace existing storage metadata on the selected device.</p>
<p>Initialize the physical volume:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pvcreate /dev/sdb
</code></pre></figure>
<p>Create a volume group:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo vgcreate vgdata /dev/sdb
</code></pre></figure>
<p>Create a 5 GiB logical volume:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lvcreate -L 5G -n lvapp vgdata
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pvs
sudo vgs
sudo lvs
</code></pre></figure>
<p>Create an ext4 filesystem:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkfs.ext4 /dev/vgdata/lvapp
</code></pre></figure>
<p>Mount:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /mnt/lvm-lab
sudo mount /dev/vgdata/lvapp /mnt/lvm-lab
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt /mnt/lvm-lab
df -h /mnt/lvm-lab
</code></pre></figure>
`,headings:[{id:"theory-9-5-create-an-lvm-volume-disposable-lab-disk-only",label:"9.5 Create an LVM volume — disposable lab disk only",depth:3}]},"m06/p9/s6":{markdown:`### 9.6 Expand a logical volume

Suppose the logical volume needs an additional 2 GiB, and \`vgdata\` has enough free extents.

Check:

\`\`\`bash
sudo vgs
sudo lvs
\`\`\`

For ext4, expand the LV and filesystem together:

\`\`\`text
sudo lvextend -r -L +2G /dev/vgdata/lvapp
\`\`\`

The \`-r\` option requests filesystem resizing through LVM's supported resize tooling.

Verify:

\`\`\`bash
df -h /mnt/lvm-lab
sudo lvs
\`\`\`

For XFS, a common approach is:

\`\`\`text
sudo lvextend -L +2G /dev/vgdata/lvapp
sudo xfs_growfs /mnt/lvm-lab
\`\`\`

The XFS filesystem must be mounted for \`xfs_growfs\`.
`,html:`<h3 id="theory-9-6-expand-a-logical-volume">9.6 Expand a logical volume</h3><p>Suppose the logical volume needs an additional 2 GiB, and <code>vgdata</code> has enough free extents.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo vgs
sudo lvs
</code></pre></figure>
<p>For ext4, expand the LV and filesystem together:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lvextend -r -L +2G /dev/vgdata/lvapp
</code></pre></figure>
<p>The <code>-r</code> option requests filesystem resizing through LVM&#39;s supported resize tooling.</p>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h /mnt/lvm-lab
sudo lvs
</code></pre></figure>
<p>For XFS, a common approach is:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lvextend -L +2G /dev/vgdata/lvapp
sudo xfs_growfs /mnt/lvm-lab
</code></pre></figure>
<p>The XFS filesystem must be mounted for <code>xfs_growfs</code>.</p>
`,headings:[{id:"theory-9-6-expand-a-logical-volume",label:"9.6 Expand a logical volume",depth:3}]},"m06/p9/s7":{markdown:`### 9.7 Add another physical volume

If a second verified empty disk is available:

\`\`\`text
sudo pvcreate /dev/sdc
sudo vgextend vgdata /dev/sdc
\`\`\`

Verify:

\`\`\`bash
sudo vgs
sudo pvs
\`\`\`

The volume group now has capacity from both physical volumes.

**Important:** Spanning a logical volume across multiple disks does not automatically provide redundancy. Failure of a disk containing required extents can make the logical volume unusable.
`,html:`<h3 id="theory-9-7-add-another-physical-volume">9.7 Add another physical volume</h3><p>If a second verified empty disk is available:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pvcreate /dev/sdc
sudo vgextend vgdata /dev/sdc
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo vgs
sudo pvs
</code></pre></figure>
<p>The volume group now has capacity from both physical volumes.</p>
<p><strong>Important:</strong> Spanning a logical volume across multiple disks does not automatically provide redundancy. Failure of a disk containing required extents can make the logical volume unusable.</p>
`,headings:[{id:"theory-9-7-add-another-physical-volume",label:"9.7 Add another physical volume",depth:3}]},"m06/p9/s8":{markdown:`### 9.8 Shrinking LVM storage

Shrinking is riskier than expansion.

For ext4, a safe procedure generally requires stopping applications, unmounting, checking the filesystem, shrinking the filesystem, and then shrinking the logical volume.

For XFS, normal in-place shrinking is not supported.

Never reduce the LV below the size of its filesystem. This can permanently destroy data.
`,html:`<h3 id="theory-9-8-shrinking-lvm-storage">9.8 Shrinking LVM storage</h3><p>Shrinking is riskier than expansion.</p>
<p>For ext4, a safe procedure generally requires stopping applications, unmounting, checking the filesystem, shrinking the filesystem, and then shrinking the logical volume.</p>
<p>For XFS, normal in-place shrinking is not supported.</p>
<p>Never reduce the LV below the size of its filesystem. This can permanently destroy data.</p>
`,headings:[{id:"theory-9-8-shrinking-lvm-storage",label:"9.8 Shrinking LVM storage",depth:3}]},"m06/p10/s1":{markdown:`## 10. LVM snapshots

LVM snapshots capture a logical volume's state at a particular point in time using supported snapshot mechanisms.

Snapshots are useful for short-term recovery, testing, and creating a consistent source for backups.

### 10.1 Example classic LVM snapshot

For a traditional thick logical volume:

\`\`\`text
sudo lvcreate \\
  -L 2G \\
  -s \\
  -n lvapp_snap \\
  /dev/vgdata/lvapp
\`\`\`

The snapshot's allocated space stores changed blocks. Its capacity must be planned according to expected changes during the snapshot's lifetime.

Thin-provisioned LVM snapshots behave differently.
`,html:`<h3 id="theory-10-lvm-snapshots">10. LVM snapshots</h3><p>LVM snapshots capture a logical volume&#39;s state at a particular point in time using supported snapshot mechanisms.</p>
<p>Snapshots are useful for short-term recovery, testing, and creating a consistent source for backups.</p>
<h4 id="theory-10-1-example-classic-lvm-snapshot">10.1 Example classic LVM snapshot</h4><p>For a traditional thick logical volume:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lvcreate \\
  -L 2G \\
  -s \\
  -n lvapp_snap \\
  /dev/vgdata/lvapp
</code></pre></figure>
<p>The snapshot&#39;s allocated space stores changed blocks. Its capacity must be planned according to expected changes during the snapshot&#39;s lifetime.</p>
<p>Thin-provisioned LVM snapshots behave differently.</p>
`,headings:[{id:"theory-10-lvm-snapshots",label:"10. LVM snapshots",depth:2},{id:"theory-10-1-example-classic-lvm-snapshot",label:"10.1 Example classic LVM snapshot",depth:3}]},"m06/p10/s2":{markdown:`### 10.2 Important limitations

- A snapshot is not an independent off-host backup.
- Classic snapshots can become invalid when their copy-on-write space fills.
- Snapshots may be crash-consistent rather than application-consistent.
- Databases may require flushing, quiescing, or database-native backup procedures.
- Snapshots can increase I/O overhead and consume storage.

**Production recommendation:** Use snapshots as part of a backup strategy, not as the entire strategy. Maintain independently recoverable backups and test restoration.
`,html:`<h3 id="theory-10-2-important-limitations">10.2 Important limitations</h3><ul>
<li>A snapshot is not an independent off-host backup.</li>
<li>Classic snapshots can become invalid when their copy-on-write space fills.</li>
<li>Snapshots may be crash-consistent rather than application-consistent.</li>
<li>Databases may require flushing, quiescing, or database-native backup procedures.</li>
<li>Snapshots can increase I/O overhead and consume storage.</li>
</ul>
<p><strong>Production recommendation:</strong> Use snapshots as part of a backup strategy, not as the entire strategy. Maintain independently recoverable backups and test restoration.</p>
`,headings:[{id:"theory-10-2-important-limitations",label:"10.2 Important limitations",depth:3}]},"m06/p11/s1":{markdown:`## 11. RAID — Redundant Array of Independent Disks

RAID combines multiple storage devices to improve availability, performance, or both, depending on the level.

It is commonly implemented using hardware controllers, Linux \`mdadm\`, or other storage systems.

### 11.1 RAID 0 — striping

| Disk 1 | Disk 2 |
| --- | --- |
| A1 | A2 |
| B1 | B2 |
| C1 | C2 |

RAID 0 provides no disk fault tolerance. Failure of either disk can destroy access to the striped dataset.
`,html:`<h3 id="theory-11-raid-redundant-array-of-independent-disks">11. RAID — Redundant Array of Independent Disks</h3><p>RAID combines multiple storage devices to improve availability, performance, or both, depending on the level.</p>
<p>It is commonly implemented using hardware controllers, Linux <code>mdadm</code>, or other storage systems.</p>
<h4 id="theory-11-1-raid-0-striping">11.1 RAID 0 — striping</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Disk 1</th>
<th>Disk 2</th>
</tr>
</thead>
<tbody><tr>
<td>A1</td>
<td>A2</td>
</tr>
<tr>
<td>B1</td>
<td>B2</td>
</tr>
<tr>
<td>C1</td>
<td>C2</td>
</tr>
</tbody></table>
</div>
<p>RAID 0 provides no disk fault tolerance. Failure of either disk can destroy access to the striped dataset.</p>
`,headings:[{id:"theory-11-raid-redundant-array-of-independent-disks",label:"11. RAID — Redundant Array of Independent Disks",depth:2},{id:"theory-11-1-raid-0-striping",label:"11.1 RAID 0 — striping",depth:3}]},"m06/p11/s2":{markdown:`### 11.2 RAID 1 — mirroring

| Disk 1 | Disk 2 |
| --- | --- |
| A | A |
| B | B |
| C | C |

In a healthy two-disk RAID 1 array, either disk can fail without immediately losing access to the mirrored data.
`,html:`<h3 id="theory-11-2-raid-1-mirroring">11.2 RAID 1 — mirroring</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Disk 1</th>
<th>Disk 2</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td>A</td>
</tr>
<tr>
<td>B</td>
<td>B</td>
</tr>
<tr>
<td>C</td>
<td>C</td>
</tr>
</tbody></table>
</div>
<p>In a healthy two-disk RAID 1 array, either disk can fail without immediately losing access to the mirrored data.</p>
`,headings:[{id:"theory-11-2-raid-1-mirroring",label:"11.2 RAID 1 — mirroring",depth:3}]},"m06/p11/s3":{markdown:"### 11.3 RAID level comparison\n\n| RAID    | Minimum disks | Usable capacity with equal-sized disks | Fault tolerance                        |\n| ------- | ------------- | -------------------------------------- | -------------------------------------- |\n| RAID 0  | 2             | `N × S`                       | None                                   |\n| RAID 1  | 2             | Commonly `S` for a two-disk mirror | One disk in a two-disk mirror          |\n| RAID 5  | 3             | `(N-1)× S`                    | One disk                               |\n| RAID 6  | 4             | `(N-2)× S`                    | Two disks                              |\n| RAID 10 | 4             | Commonly `(N/2)× S`           | Depends on which mirrored members fail |\n\nHere `N` is the number of disks and `S` is the capacity of each equal-sized disk. The formulas are simplified and exclude metadata and implementation overhead.\n",html:`<h3 id="theory-11-3-raid-level-comparison">11.3 RAID level comparison</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>RAID</th>
<th>Minimum disks</th>
<th>Usable capacity with equal-sized disks</th>
<th>Fault tolerance</th>
</tr>
</thead>
<tbody><tr>
<td>RAID 0</td>
<td>2</td>
<td><code>N × S</code></td>
<td>None</td>
</tr>
<tr>
<td>RAID 1</td>
<td>2</td>
<td>Commonly <code>S</code> for a two-disk mirror</td>
<td>One disk in a two-disk mirror</td>
</tr>
<tr>
<td>RAID 5</td>
<td>3</td>
<td><code>(N-1)× S</code></td>
<td>One disk</td>
</tr>
<tr>
<td>RAID 6</td>
<td>4</td>
<td><code>(N-2)× S</code></td>
<td>Two disks</td>
</tr>
<tr>
<td>RAID 10</td>
<td>4</td>
<td>Commonly <code>(N/2)× S</code></td>
<td>Depends on which mirrored members fail</td>
</tr>
</tbody></table>
</div>
<p>Here <code>N</code> is the number of disks and <code>S</code> is the capacity of each equal-sized disk. The formulas are simplified and exclude metadata and implementation overhead.</p>
`,headings:[{id:"theory-11-3-raid-level-comparison",label:"11.3 RAID level comparison",depth:3}]},"m06/p11/s4":{markdown:`### 11.4 RAID capacity example

For RAID 5 using four equal-sized 100 GiB disks:

| Measurement | Simplified capacity |
| --- | --- |
| Raw capacity | 400 GiB |
| RAID 5 usable capacity | 300 GiB |

The formula is \`(N - 1) × S\`, excluding metadata and implementation overhead. RAID 1 can be modeled as a full mirror of the selected disks; RAID 10 as paired mirrors. Actual layouts and usable capacity may vary.
`,html:`<h3 id="theory-11-4-raid-capacity-example">11.4 RAID capacity example</h3><p>For RAID 5 using four equal-sized 100 GiB disks:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Measurement</th>
<th>Simplified capacity</th>
</tr>
</thead>
<tbody><tr>
<td>Raw capacity</td>
<td>400 GiB</td>
</tr>
<tr>
<td>RAID 5 usable capacity</td>
<td>300 GiB</td>
</tr>
</tbody></table>
</div>
<p>The formula is <code>(N - 1) × S</code>, excluding metadata and implementation overhead. RAID 1 can be modeled as a full mirror of the selected disks; RAID 10 as paired mirrors. Actual layouts and usable capacity may vary.</p>
`,headings:[{id:"theory-11-4-raid-capacity-example",label:"11.4 RAID capacity example",depth:3}]},"m06/p11/s5":{markdown:`### 11.5 RAID is not backup

RAID may protect against certain disk failures, but it does not protect against accidental deletion, ransomware, application corruption, or all multi-disk failures.

For example, deleting a file from a RAID 1 array deletes it from the mirrored filesystem as well.

You still need independent backups.
`,html:`<h3 id="theory-11-5-raid-is-not-backup">11.5 RAID is not backup</h3><p>RAID may protect against certain disk failures, but it does not protect against accidental deletion, ransomware, application corruption, or all multi-disk failures.</p>
<p>For example, deleting a file from a RAID 1 array deletes it from the mirrored filesystem as well.</p>
<p>You still need independent backups.</p>
`,headings:[{id:"theory-11-5-raid-is-not-backup",label:"11.5 RAID is not backup",depth:3}]},"m06/p12/s1":{markdown:"## 12. Linux software RAID with `mdadm`\n\n`mdadm` manages Linux MD software RAID arrays.\n\n### 12.1 Inspect RAID status\n\n```bash\ncat /proc/mdstat\n```\n\nInspect an array:\n\n```bash\nsudo mdadm --detail /dev/md0\n```\n",html:`<h3 id="theory-12-linux-software-raid-with-mdadm">12. Linux software RAID with <code>mdadm</code></h3><p><code>mdadm</code> manages Linux MD software RAID arrays.</p>
<h4 id="theory-12-1-inspect-raid-status">12.1 Inspect RAID status</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/mdstat
</code></pre></figure>
<p>Inspect an array:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mdadm --detail /dev/md0
</code></pre></figure>
`,headings:[{id:"theory-12-linux-software-raid-with-mdadm",label:"12. Linux software RAID with mdadm",depth:2},{id:"theory-12-1-inspect-raid-status",label:"12.1 Inspect RAID status",depth:3}]},"m06/p12/s2":{markdown:`### 12.2 Create RAID 1 — disposable disks only

Assume \`/dev/sdb\` and \`/dev/sdc\` are two verified empty lab disks.

\`\`\`text
sudo mdadm --create /dev/md0 \\
  --level=1 \\
  --raid-devices=2 \\
  /dev/sdb /dev/sdc
\`\`\`

This destroys existing data or storage metadata on the selected devices.

Verify:

\`\`\`bash
cat /proc/mdstat
sudo mdadm --detail /dev/md0
\`\`\`

Format the new array:

\`\`\`text
sudo mkfs.ext4 /dev/md0
\`\`\`

Mount:

\`\`\`text
sudo mkdir -p /mnt/raid-lab
sudo mount /dev/md0 /mnt/raid-lab
\`\`\`

Verify:

\`\`\`bash
df -h /mnt/raid-lab
\`\`\`
`,html:`<h3 id="theory-12-2-create-raid-1-disposable-disks-only">12.2 Create RAID 1 — disposable disks only</h3><p>Assume <code>/dev/sdb</code> and <code>/dev/sdc</code> are two verified empty lab disks.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mdadm --create /dev/md0 \\
  --level=1 \\
  --raid-devices=2 \\
  /dev/sdb /dev/sdc
</code></pre></figure>
<p>This destroys existing data or storage metadata on the selected devices.</p>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/mdstat
sudo mdadm --detail /dev/md0
</code></pre></figure>
<p>Format the new array:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkfs.ext4 /dev/md0
</code></pre></figure>
<p>Mount:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /mnt/raid-lab
sudo mount /dev/md0 /mnt/raid-lab
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h /mnt/raid-lab
</code></pre></figure>
`,headings:[{id:"theory-12-2-create-raid-1-disposable-disks-only",label:"12.2 Create RAID 1 — disposable disks only",depth:3}]},"m06/p12/s3":{markdown:`### 12.3 Monitor RAID health

\`\`\`bash
cat /proc/mdstat
\`\`\`

\`\`\`bash
sudo mdadm --detail /dev/md0
\`\`\`

Important states include clean, degraded, recovering, and resyncing.

A degraded array may continue operating, but its protection against further disk failures is reduced.
`,html:`<h3 id="theory-12-3-monitor-raid-health">12.3 Monitor RAID health</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/mdstat
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mdadm --detail /dev/md0
</code></pre></figure>
<p>Important states include clean, degraded, recovering, and resyncing.</p>
<p>A degraded array may continue operating, but its protection against further disk failures is reduced.</p>
`,headings:[{id:"theory-12-3-monitor-raid-health",label:"12.3 Monitor RAID health",depth:3}]},"m06/p12/s4":{markdown:`### 12.4 Production RAID considerations

A production RAID configuration needs persistent assembly metadata, monitoring, alerting, and a documented disk-replacement procedure.

Do not deliberately fail a member of a production array merely to practice recovery.

For cloud deployments, also consider whether application-level replication, managed storage, or database replication provides a better reliability model than host-managed RAID.
`,html:`<h3 id="theory-12-4-production-raid-considerations">12.4 Production RAID considerations</h3><p>A production RAID configuration needs persistent assembly metadata, monitoring, alerting, and a documented disk-replacement procedure.</p>
<p>Do not deliberately fail a member of a production array merely to practice recovery.</p>
<p>For cloud deployments, also consider whether application-level replication, managed storage, or database replication provides a better reliability model than host-managed RAID.</p>
`,headings:[{id:"theory-12-4-production-raid-considerations",label:"12.4 Production RAID considerations",depth:3}]},"m06/p13/s1":{markdown:"## 13. Storage monitoring: `df`, `du`, and `lsblk`\n\nThese three commands answer different questions.\n\n| Command | Main question                                                |\n| ------- | ------------------------------------------------------------ |\n| `df`    | How much space is used and available on mounted filesystems? |\n| `du`    | How much storage is attributed to files and directories?     |\n| `lsblk` | Which block devices exist, and how are they organized?       |\n\n### 13.1 `df`\n\n```bash\ndf -h\n```\n\nIllustrative output:\n\n```text\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1   30G   22G  8.0G  74% /\n/dev/nvme1n1p1  100G   40G   60G  40% /data\n```\n\nCheck a specific mount:\n\n```bash\ndf -h /data\n```\n\nCheck inode usage:\n\n```bash\ndf -i\n```\n",html:`<h3 id="theory-13-storage-monitoring-df-du-and-lsblk">13. Storage monitoring: <code>df</code>, <code>du</code>, and <code>lsblk</code></h3><p>These three commands answer different questions.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Main question</th>
</tr>
</thead>
<tbody><tr>
<td><code>df</code></td>
<td>How much space is used and available on mounted filesystems?</td>
</tr>
<tr>
<td><code>du</code></td>
<td>How much storage is attributed to files and directories?</td>
</tr>
<tr>
<td><code>lsblk</code></td>
<td>Which block devices exist, and how are they organized?</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-13-1-df">13.1 <code>df</code></h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h
</code></pre></figure>
<p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1   30G   22G  8.0G  74% /
/dev/nvme1n1p1  100G   40G   60G  40% /data
</code></pre></figure>
<p>Check a specific mount:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h /data
</code></pre></figure>
<p>Check inode usage:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -i
</code></pre></figure>
`,headings:[{id:"theory-13-storage-monitoring-df-du-and-lsblk",label:"13. Storage monitoring: df, du, and lsblk",depth:2},{id:"theory-13-1-df",label:"13.1 df",depth:3}]},"m06/p13/s2":{markdown:"### 13.2 `du`\n\nCheck directory usage:\n\n```bash\nsudo du -sh /var/log\n```\n\nInspect immediate children:\n\n```bash\nsudo du -h --max-depth=1 /var/log\n```\n\nFind large directories:\n\n```bash\nsudo du -x -h --max-depth=1 /var | sort -h\n```\n\n`-x` keeps `du` on the same filesystem.\n\nBe cautious when running large recursive scans on busy production storage because they can generate significant metadata I/O.\n",html:`<h3 id="theory-13-2-du">13.2 <code>du</code></h3><p>Check directory usage:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo du -sh /var/log
</code></pre></figure>
<p>Inspect immediate children:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo du -h --max-depth=1 /var/log
</code></pre></figure>
<p>Find large directories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo du -x -h --max-depth=1 /var | sort -h
</code></pre></figure>
<p><code>-x</code> keeps <code>du</code> on the same filesystem.</p>
<p>Be cautious when running large recursive scans on busy production storage because they can generate significant metadata I/O.</p>
`,headings:[{id:"theory-13-2-du",label:"13.2 du",depth:3}]},"m06/p13/s3":{markdown:"### 13.3 `lsblk`\n\n```bash\nlsblk -f\n```\n\nShow block device sizes:\n\n```bash\nlsblk -o NAME,SIZE,TYPE,MOUNTPOINTS\n```\n",html:`<h3 id="theory-13-3-lsblk">13.3 <code>lsblk</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
</code></pre></figure>
<p>Show block device sizes:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS
</code></pre></figure>
`,headings:[{id:"theory-13-3-lsblk",label:"13.3 lsblk",depth:3}]},"m06/p13/s4":{markdown:`### 13.4 \`df\` vs \`du\` mismatch

Suppose \`df\` reports that a filesystem is 95% full, but \`du\` cannot account for that usage.

Potential causes include:

- Deleted files still held open by processes.
- Filesystem metadata and reserved blocks.
- Files hidden beneath active mount points.
- Differences in filesystem accounting.
- Snapshots or filesystem-specific allocation behavior.

Inspect deleted-but-open files:

\`\`\`bash
sudo lsof +L1
\`\`\`

If a large deleted log file remains open, the disk space may not be released until the process closes the file descriptor.

Restarting the service may resolve that specific situation, but first consider service availability and whether a safer log-reopen mechanism exists.
`,html:`<h3 id="theory-13-4-df-vs-du-mismatch">13.4 <code>df</code> vs <code>du</code> mismatch</h3><p>Suppose <code>df</code> reports that a filesystem is 95% full, but <code>du</code> cannot account for that usage.</p>
<p>Potential causes include:</p>
<ul>
<li>Deleted files still held open by processes.</li>
<li>Filesystem metadata and reserved blocks.</li>
<li>Files hidden beneath active mount points.</li>
<li>Differences in filesystem accounting.</li>
<li>Snapshots or filesystem-specific allocation behavior.</li>
</ul>
<p>Inspect deleted-but-open files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lsof +L1
</code></pre></figure>
<p>If a large deleted log file remains open, the disk space may not be released until the process closes the file descriptor.</p>
<p>Restarting the service may resolve that specific situation, but first consider service availability and whether a safer log-reopen mechanism exists.</p>
`,headings:[{id:"theory-13-4-df-vs-du-mismatch",label:"13.4 df vs du mismatch",depth:3}]},"m06/p14/s1":{markdown:`## 14. Advanced storage monitoring and performance

Capacity and performance are separate concerns.

A disk can have 80% free space but still be overloaded by I/O requests.

### 14.1 Important storage metrics

| Metric             | Meaning                            | Why it matters                  |
| ------------------ | ---------------------------------- | ------------------------------- |
| IOPS               | Input/output operations per second | Important for random I/O        |
| Throughput         | Data transferred per second        | Important for sequential I/O    |
| Latency            | Time to complete an I/O request    | Directly affects response times |
| Queue depth        | Outstanding I/O requests           | Helps identify congestion       |
| Utilization        | Device activity over time          | Useful but not sufficient alone |
| Free capacity      | Available storage space            | Prevents allocation failures    |
| Inode availability | Available file metadata entries    | Prevents file creation failures |
`,html:`<h3 id="theory-14-advanced-storage-monitoring-and-performance">14. Advanced storage monitoring and performance</h3><p>Capacity and performance are separate concerns.</p>
<p>A disk can have 80% free space but still be overloaded by I/O requests.</p>
<h4 id="theory-14-1-important-storage-metrics">14.1 Important storage metrics</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Metric</th>
<th>Meaning</th>
<th>Why it matters</th>
</tr>
</thead>
<tbody><tr>
<td>IOPS</td>
<td>Input/output operations per second</td>
<td>Important for random I/O</td>
</tr>
<tr>
<td>Throughput</td>
<td>Data transferred per second</td>
<td>Important for sequential I/O</td>
</tr>
<tr>
<td>Latency</td>
<td>Time to complete an I/O request</td>
<td>Directly affects response times</td>
</tr>
<tr>
<td>Queue depth</td>
<td>Outstanding I/O requests</td>
<td>Helps identify congestion</td>
</tr>
<tr>
<td>Utilization</td>
<td>Device activity over time</td>
<td>Useful but not sufficient alone</td>
</tr>
<tr>
<td>Free capacity</td>
<td>Available storage space</td>
<td>Prevents allocation failures</td>
</tr>
<tr>
<td>Inode availability</td>
<td>Available file metadata entries</td>
<td>Prevents file creation failures</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-14-advanced-storage-monitoring-and-performance",label:"14. Advanced storage monitoring and performance",depth:2},{id:"theory-14-1-important-storage-metrics",label:"14.1 Important storage metrics",depth:3}]},"m06/p14/s2":{markdown:"### 14.2 `iostat`\n\nInstall on Ubuntu:\n\n```bash\nsudo apt install sysstat\n```\n\nOn Amazon Linux 2023:\n\n```bash\nsudo dnf install sysstat\n```\n\nMonitor devices:\n\n```bash\niostat -xz 1\n```\n\nImportant fields may include:\n\n- `r/s` — read operations per second.\n- `w/s` — write operations per second.\n- `rkB/s` and `wkB/s` — throughput.\n- `r_await` and `w_await` — average read/write request latency.\n- `aqu-sz` — average queue size.\n- `%util` — proportion of time the device reported activity.\n\nThe exact fields depend on the installed `sysstat` version.\n\n**Important:** `%util` approaching 100% does not universally prove saturation, especially with modern parallel NVMe devices.\n",html:`<h3 id="theory-14-2-iostat">14.2 <code>iostat</code></h3><p>Install on Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install sysstat
</code></pre></figure>
<p>On Amazon Linux 2023:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install sysstat
</code></pre></figure>
<p>Monitor devices:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>iostat -xz 1
</code></pre></figure>
<p>Important fields may include:</p>
<ul>
<li><code>r/s</code> — read operations per second.</li>
<li><code>w/s</code> — write operations per second.</li>
<li><code>rkB/s</code> and <code>wkB/s</code> — throughput.</li>
<li><code>r_await</code> and <code>w_await</code> — average read/write request latency.</li>
<li><code>aqu-sz</code> — average queue size.</li>
<li><code>%util</code> — proportion of time the device reported activity.</li>
</ul>
<p>The exact fields depend on the installed <code>sysstat</code> version.</p>
<p><strong>Important:</strong> <code>%util</code> approaching 100% does not universally prove saturation, especially with modern parallel NVMe devices.</p>
`,headings:[{id:"theory-14-2-iostat",label:"14.2 iostat",depth:3}]},"m06/p14/s3":{markdown:"### 14.3 `iotop`\n\nWhere installed and supported:\n\n```bash\nsudo iotop -o\n```\n\nThis can help identify processes generating I/O.\n\nFor deeper investigation, Linux tools such as `pidstat`, `sar`, `blktrace`, and eBPF-based tracing can provide additional information.\n",html:`<h3 id="theory-14-3-iotop">14.3 <code>iotop</code></h3><p>Where installed and supported:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iotop -o
</code></pre></figure>
<p>This can help identify processes generating I/O.</p>
<p>For deeper investigation, Linux tools such as <code>pidstat</code>, <code>sar</code>, <code>blktrace</code>, and eBPF-based tracing can provide additional information.</p>
`,headings:[{id:"theory-14-3-iotop",label:"14.3 iotop",depth:3}]},"m06/p14/s4":{markdown:`### 14.4 Inode exhaustion

A filesystem can run out of available inodes even when free disk capacity remains.

Check:

\`\`\`bash
df -i
\`\`\`

This is especially relevant to filesystems with a fixed inode population, such as ext4.

A directory containing millions of small files can exhaust available inodes.

XFS allocates inode structures differently, so its behavior is not identical.
`,html:`<h3 id="theory-14-4-inode-exhaustion">14.4 Inode exhaustion</h3><p>A filesystem can run out of available inodes even when free disk capacity remains.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -i
</code></pre></figure>
<p>This is especially relevant to filesystems with a fixed inode population, such as ext4.</p>
<p>A directory containing millions of small files can exhaust available inodes.</p>
<p>XFS allocates inode structures differently, so its behavior is not identical.</p>
`,headings:[{id:"theory-14-4-inode-exhaustion",label:"14.4 Inode exhaustion",depth:3}]},"m06/p14/s5":{markdown:`### 14.5 Monitoring thresholds

For an illustrative production policy:

| Metric             | Warning                 | Critical                |
| ------------------ | ----------------------- | ----------------------- |
| Filesystem usage   | 80%                     | 90%                     |
| Inode usage        | 80%                     | 90%                     |
| Available capacity | Forecast-based          | Imminent exhaustion     |
| I/O latency        | Above workload baseline | Sustained SLO violation |

These are starting points, not universal thresholds.

For a rapidly growing filesystem, alerting at 80% may be too late. Capacity forecasts and time-to-full alerts are often more useful.
`,html:`<h3 id="theory-14-5-monitoring-thresholds">14.5 Monitoring thresholds</h3><p>For an illustrative production policy:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Metric</th>
<th>Warning</th>
<th>Critical</th>
</tr>
</thead>
<tbody><tr>
<td>Filesystem usage</td>
<td>80%</td>
<td>90%</td>
</tr>
<tr>
<td>Inode usage</td>
<td>80%</td>
<td>90%</td>
</tr>
<tr>
<td>Available capacity</td>
<td>Forecast-based</td>
<td>Imminent exhaustion</td>
</tr>
<tr>
<td>I/O latency</td>
<td>Above workload baseline</td>
<td>Sustained SLO violation</td>
</tr>
</tbody></table>
</div>
<p>These are starting points, not universal thresholds.</p>
<p>For a rapidly growing filesystem, alerting at 80% may be too late. Capacity forecasts and time-to-full alerts are often more useful.</p>
`,headings:[{id:"theory-14-5-monitoring-thresholds",label:"14.5 Monitoring thresholds",depth:3}]},"m06/p15/s1":{markdown:`## 15. AWS EBS — Cloud storage management

Amazon Elastic Block Store (EBS) provides persistent block storage for EC2 instances.

An EBS volume appears to Linux as a block device. You can partition, format, mount, and monitor it using familiar Linux tools.

### 15.1 AWS storage architecture

| Cloud storage layer | Purpose |
| --- | --- |
| Amazon EC2 instance | Linux operating system |
| Attached EBS volume | Persistent network-attached block storage |
| Linux block device | For example, /dev/nvme1n1 |
| Filesystem mounted at /data | Application reads and writes files |
`,html:`<h3 id="theory-15-aws-ebs-cloud-storage-management">15. AWS EBS — Cloud storage management</h3><p>Amazon Elastic Block Store (EBS) provides persistent block storage for EC2 instances.</p>
<p>An EBS volume appears to Linux as a block device. You can partition, format, mount, and monitor it using familiar Linux tools.</p>
<h4 id="theory-15-1-aws-storage-architecture">15.1 AWS storage architecture</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Cloud storage layer</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>Amazon EC2 instance</td>
<td>Linux operating system</td>
</tr>
<tr>
<td>Attached EBS volume</td>
<td>Persistent network-attached block storage</td>
</tr>
<tr>
<td>Linux block device</td>
<td>For example, /dev/nvme1n1</td>
</tr>
<tr>
<td>Filesystem mounted at /data</td>
<td>Application reads and writes files</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-15-aws-ebs-cloud-storage-management",label:"15. AWS EBS — Cloud storage management",depth:2},{id:"theory-15-1-aws-storage-architecture",label:"15.1 AWS storage architecture",depth:3}]},"m06/p15/s2":{markdown:`### 15.2 EBS volume types

Common EBS types include:

| Type  | General purpose                                   |
| ----- | ------------------------------------------------- |
| \`gp3\` | General-purpose SSD with configurable performance |
| \`gp2\` | Older general-purpose SSD                         |
| \`io2\` | Provisioned IOPS SSD for demanding workloads      |
| \`st1\` | Throughput-optimized HDD                          |
| \`sc1\` | Cold HDD for infrequently accessed workloads      |

Performance capabilities, availability, and pricing should be checked against current AWS documentation when selecting a volume.
`,html:`<h3 id="theory-15-2-ebs-volume-types">15.2 EBS volume types</h3><p>Common EBS types include:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Type</th>
<th>General purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>gp3</code></td>
<td>General-purpose SSD with configurable performance</td>
</tr>
<tr>
<td><code>gp2</code></td>
<td>Older general-purpose SSD</td>
</tr>
<tr>
<td><code>io2</code></td>
<td>Provisioned IOPS SSD for demanding workloads</td>
</tr>
<tr>
<td><code>st1</code></td>
<td>Throughput-optimized HDD</td>
</tr>
<tr>
<td><code>sc1</code></td>
<td>Cold HDD for infrequently accessed workloads</td>
</tr>
</tbody></table>
</div>
<p>Performance capabilities, availability, and pricing should be checked against current AWS documentation when selecting a volume.</p>
`,headings:[{id:"theory-15-2-ebs-volume-types",label:"15.2 EBS volume types",depth:3}]},"m06/p15/s3":{markdown:`### 15.3 Attach and discover a new EBS volume

After attaching a new volume through AWS, inspect:

\`\`\`bash
lsblk
\`\`\`

For Nitro-based EC2 instances, EBS volumes commonly appear as NVMe devices.

Do not assume the Linux device name will exactly match the device name entered in the AWS console.

Inspect:

\`\`\`bash
lsblk -f
sudo blkid
\`\`\`

For a new, empty volume, create a filesystem only after verifying that the device contains no data you need.

Example:

\`\`\`text
sudo mkfs.xfs /dev/nvme1n1
\`\`\`

This example formats the whole device without a partition.

Mount:

\`\`\`text
sudo mkdir -p /data
sudo mount /dev/nvme1n1 /data
\`\`\`

Verify:

\`\`\`bash
df -h /data
\`\`\`

For persistent use, configure an appropriate UUID-based \`/etc/fstab\` entry.
`,html:`<h3 id="theory-15-3-attach-and-discover-a-new-ebs-volume">15.3 Attach and discover a new EBS volume</h3><p>After attaching a new volume through AWS, inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk
</code></pre></figure>
<p>For Nitro-based EC2 instances, EBS volumes commonly appear as NVMe devices.</p>
<p>Do not assume the Linux device name will exactly match the device name entered in the AWS console.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
sudo blkid
</code></pre></figure>
<p>For a new, empty volume, create a filesystem only after verifying that the device contains no data you need.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkfs.xfs /dev/nvme1n1
</code></pre></figure>
<p>This example formats the whole device without a partition.</p>
<p>Mount:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /data
sudo mount /dev/nvme1n1 /data
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h /data
</code></pre></figure>
<p>For persistent use, configure an appropriate UUID-based <code>/etc/fstab</code> entry.</p>
`,headings:[{id:"theory-15-3-attach-and-discover-a-new-ebs-volume",label:"15.3 Attach and discover a new EBS volume",depth:3}]},"m06/p15/s4":{markdown:`### 15.4 Expand an EBS volume

Suppose an EBS volume is increased from 20 GiB to 40 GiB in AWS.

The Linux filesystem may still report its original size.

There are two distinct operations:

1. Increase the underlying EBS volume capacity.
2. Expand the Linux partition, logical volume, and/or filesystem as applicable.

Inspect:

\`\`\`bash
lsblk
df -h
\`\`\`

For a filesystem directly on an enlarged XFS device:

\`\`\`text
sudo xfs_growfs /data
\`\`\`

For ext4 directly on the enlarged device:

\`\`\`text
sudo resize2fs /dev/nvme1n1
\`\`\`

If a partition is involved, the partition must first be extended using an appropriate tool such as \`growpart\`, after verifying the layout.

If LVM is involved, the PV and LV may also require expansion.

**Never blindly run a filesystem resize command without identifying the actual storage stack.**
`,html:`<h3 id="theory-15-4-expand-an-ebs-volume">15.4 Expand an EBS volume</h3><p>Suppose an EBS volume is increased from 20 GiB to 40 GiB in AWS.</p>
<p>The Linux filesystem may still report its original size.</p>
<p>There are two distinct operations:</p>
<ol>
<li>Increase the underlying EBS volume capacity.</li>
<li>Expand the Linux partition, logical volume, and/or filesystem as applicable.</li>
</ol>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk
df -h
</code></pre></figure>
<p>For a filesystem directly on an enlarged XFS device:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo xfs_growfs /data
</code></pre></figure>
<p>For ext4 directly on the enlarged device:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo resize2fs /dev/nvme1n1
</code></pre></figure>
<p>If a partition is involved, the partition must first be extended using an appropriate tool such as <code>growpart</code>, after verifying the layout.</p>
<p>If LVM is involved, the PV and LV may also require expansion.</p>
<p><strong>Never blindly run a filesystem resize command without identifying the actual storage stack.</strong></p>
`,headings:[{id:"theory-15-4-expand-an-ebs-volume",label:"15.4 Expand an EBS volume",depth:3}]},"m06/p15/s5":{markdown:`### 15.5 EBS snapshots and backups

EBS snapshots are point-in-time backups of EBS volume data managed by AWS.

They are useful for recovery, migration, and automated backup workflows.

However, an EBS snapshot is not automatically application-consistent. Databases and active applications may require additional coordination.

A robust backup plan includes:

- Scheduled backups.
- Appropriate retention policies.
- Encryption and access control.
- Cross-account or cross-Region copies when required.
- Periodic restoration testing.
- Defined recovery point and recovery time objectives.
`,html:`<h3 id="theory-15-5-ebs-snapshots-and-backups">15.5 EBS snapshots and backups</h3><p>EBS snapshots are point-in-time backups of EBS volume data managed by AWS.</p>
<p>They are useful for recovery, migration, and automated backup workflows.</p>
<p>However, an EBS snapshot is not automatically application-consistent. Databases and active applications may require additional coordination.</p>
<p>A robust backup plan includes:</p>
<ul>
<li>Scheduled backups.</li>
<li>Appropriate retention policies.</li>
<li>Encryption and access control.</li>
<li>Cross-account or cross-Region copies when required.</li>
<li>Periodic restoration testing.</li>
<li>Defined recovery point and recovery time objectives.</li>
</ul>
`,headings:[{id:"theory-15-5-ebs-snapshots-and-backups",label:"15.5 EBS snapshots and backups",depth:3}]},"m06/p15/s6":{markdown:`### 15.6 EBS vs instance store

| EBS                                                               | EC2 instance store                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| Persistent block storage independent of normal instance lifecycle | Ephemeral storage tied to instance hardware/lifecycle                |
| Supports EBS snapshots                                            | No native EBS snapshot capability for instance-store data            |
| Can generally be detached/reattached within supported constraints | Cannot be treated as detachable persistent storage                   |
| Common for OS, application and database volumes                   | Useful for temporary data, caches and high-performance scratch space |

Instance-store data can be lost when the underlying instance is stopped, terminated, or its hardware fails, depending on the instance type and lifecycle event.
`,html:`<h3 id="theory-15-6-ebs-vs-instance-store">15.6 EBS vs instance store</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>EBS</th>
<th>EC2 instance store</th>
</tr>
</thead>
<tbody><tr>
<td>Persistent block storage independent of normal instance lifecycle</td>
<td>Ephemeral storage tied to instance hardware/lifecycle</td>
</tr>
<tr>
<td>Supports EBS snapshots</td>
<td>No native EBS snapshot capability for instance-store data</td>
</tr>
<tr>
<td>Can generally be detached/reattached within supported constraints</td>
<td>Cannot be treated as detachable persistent storage</td>
</tr>
<tr>
<td>Common for OS, application and database volumes</td>
<td>Useful for temporary data, caches and high-performance scratch space</td>
</tr>
</tbody></table>
</div>
<p>Instance-store data can be lost when the underlying instance is stopped, terminated, or its hardware fails, depending on the instance type and lifecycle event.</p>
`,headings:[{id:"theory-15-6-ebs-vs-instance-store",label:"15.6 EBS vs instance store",depth:3}]},"m06/p16/s1":{markdown:`## 16. Production storage troubleshooting

### Scenario 1 — \`No space left on device\`

Application error:

\`\`\`text
No space left on device
\`\`\`

Diagnose:

\`\`\`bash
df -h
df -i
lsblk -f
\`\`\`

Find large directories:

\`\`\`bash
sudo du -x -h --max-depth=1 /var | sort -h
\`\`\`

Check deleted-but-open files:

\`\`\`bash
sudo lsof +L1
\`\`\`

Potential root causes include full filesystem capacity, inode exhaustion, uncontrolled logs, temporary files, or unexpected application data growth.

Avoid deleting arbitrary files from \`/var/lib\` or database directories.
`,html:`<h3 id="theory-16-production-storage-troubleshooting">16. Production storage troubleshooting</h3><h4 id="theory-scenario-1-no-space-left-on-device">Scenario 1 — <code>No space left on device</code></h4><p>Application error:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>No space left on device
</code></pre></figure>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>df -h
df -i
lsblk -f
</code></pre></figure>
<p>Find large directories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo du -x -h --max-depth=1 /var | sort -h
</code></pre></figure>
<p>Check deleted-but-open files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo lsof +L1
</code></pre></figure>
<p>Potential root causes include full filesystem capacity, inode exhaustion, uncontrolled logs, temporary files, or unexpected application data growth.</p>
<p>Avoid deleting arbitrary files from <code>/var/lib</code> or database directories.</p>
`,headings:[{id:"theory-16-production-storage-troubleshooting",label:"16. Production storage troubleshooting",depth:2},{id:"theory-scenario-1-no-space-left-on-device",label:"Scenario 1 — No space left on device",depth:3}]},"m06/p16/s2":{markdown:`### Scenario 2 — Filesystem becomes read-only

Symptom:

\`\`\`text
Read-only file system
\`\`\`

Check:

\`\`\`bash
findmnt -T /data -o TARGET,SOURCE,FSTYPE,OPTIONS
\`\`\`

Inspect kernel logs:

\`\`\`bash
sudo journalctl -k -n 100 --no-pager
\`\`\`

Possible causes include filesystem errors, storage device problems, or an intentionally read-only mount.

Do not immediately remount read-write without understanding why the filesystem became read-only.
`,html:`<h3 id="theory-scenario-2-filesystem-becomes-read-only">Scenario 2 — Filesystem becomes read-only</h3><p>Symptom:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Read-only file system
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>findmnt -T /data -o TARGET,SOURCE,FSTYPE,OPTIONS
</code></pre></figure>
<p>Inspect kernel logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -k -n 100 --no-pager
</code></pre></figure>
<p>Possible causes include filesystem errors, storage device problems, or an intentionally read-only mount.</p>
<p>Do not immediately remount read-write without understanding why the filesystem became read-only.</p>
`,headings:[{id:"theory-scenario-2-filesystem-becomes-read-only",label:"Scenario 2 — Filesystem becomes read-only",depth:3}]},"m06/p16/s3":{markdown:`### Scenario 3 — Disk exists but application cannot access data

Check:

\`\`\`bash
lsblk -f
findmnt /data
namei -l /data
\`\`\`

Possible causes:

- Filesystem not mounted.
- Wrong mount point.
- Incorrect file permissions.
- Application started before the mount became available.
- Incorrect \`/etc/fstab\` entry.

For systemd services that require a mount, consider:

\`\`\`ini
[Unit]
RequiresMountsFor=/data
\`\`\`

This establishes mount-related dependencies for the service.
`,html:`<h3 id="theory-scenario-3-disk-exists-but-application-cannot-access-data">Scenario 3 — Disk exists but application cannot access data</h3><p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk -f
findmnt /data
namei -l /data
</code></pre></figure>
<p>Possible causes:</p>
<ul>
<li>Filesystem not mounted.</li>
<li>Wrong mount point.</li>
<li>Incorrect file permissions.</li>
<li>Application started before the mount became available.</li>
<li>Incorrect <code>/etc/fstab</code> entry.</li>
</ul>
<p>For systemd services that require a mount, consider:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
RequiresMountsFor=/data
</code></pre></figure>
<p>This establishes mount-related dependencies for the service.</p>
`,headings:[{id:"theory-scenario-3-disk-exists-but-application-cannot-access-data",label:"Scenario 3 — Disk exists but application cannot access data",depth:3}]},"m06/p16/s4":{markdown:`### Scenario 4 — High disk latency

Symptoms include slow database queries, delayed API responses, or processes stuck in I/O waits.

Inspect:

\`\`\`bash
iostat -xz 1
vmstat 1
\`\`\`

Then correlate with application metrics, storage metrics, and cloud-provider volume performance.

Potential causes include exhausted provisioned IOPS, throughput limits, excessive random I/O, or application-level write amplification.
`,html:`<h3 id="theory-scenario-4-high-disk-latency">Scenario 4 — High disk latency</h3><p>Symptoms include slow database queries, delayed API responses, or processes stuck in I/O waits.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>iostat -xz 1
vmstat 1
</code></pre></figure>
<p>Then correlate with application metrics, storage metrics, and cloud-provider volume performance.</p>
<p>Potential causes include exhausted provisioned IOPS, throughput limits, excessive random I/O, or application-level write amplification.</p>
`,headings:[{id:"theory-scenario-4-high-disk-latency",label:"Scenario 4 — High disk latency",depth:3}]},"m06/p16/s5":{markdown:`### Scenario 5 — EBS volume expanded but filesystem remains small

Compare:

\`\`\`bash
lsblk
df -h
\`\`\`

If the block device is larger than the filesystem, determine whether the layout uses partitions or LVM.

Then grow the correct layers in order.

Do not format the volume again: formatting would destroy existing filesystem contents.
`,html:`<h3 id="theory-scenario-5-ebs-volume-expanded-but-filesystem-remains-small">Scenario 5 — EBS volume expanded but filesystem remains small</h3><p>Compare:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>lsblk
df -h
</code></pre></figure>
<p>If the block device is larger than the filesystem, determine whether the layout uses partitions or LVM.</p>
<p>Then grow the correct layers in order.</p>
<p>Do not format the volume again: formatting would destroy existing filesystem contents.</p>
`,headings:[{id:"theory-scenario-5-ebs-volume-expanded-but-filesystem-remains-small",label:"Scenario 5 — EBS volume expanded but filesystem remains small",depth:3}]},"m06/p16/s6":{markdown:`### Scenario 6 — Filesystem corruption

Potential symptoms include mount failures, kernel I/O errors, and filesystem metadata errors.

The recovery approach depends on the filesystem.

For ext4, \`e2fsck\` is normally run on an unmounted filesystem.

For XFS, \`xfs_repair\` is normally run on an unmounted filesystem, and repair options must be chosen carefully.

Before repair, preserve recoverable data or create an appropriate snapshot where possible. Filesystem repair can involve data loss, particularly when metadata is badly damaged.
`,html:`<h3 id="theory-scenario-6-filesystem-corruption">Scenario 6 — Filesystem corruption</h3><p>Potential symptoms include mount failures, kernel I/O errors, and filesystem metadata errors.</p>
<p>The recovery approach depends on the filesystem.</p>
<p>For ext4, <code>e2fsck</code> is normally run on an unmounted filesystem.</p>
<p>For XFS, <code>xfs_repair</code> is normally run on an unmounted filesystem, and repair options must be chosen carefully.</p>
<p>Before repair, preserve recoverable data or create an appropriate snapshot where possible. Filesystem repair can involve data loss, particularly when metadata is badly damaged.</p>
`,headings:[{id:"theory-scenario-6-filesystem-corruption",label:"Scenario 6 — Filesystem corruption",depth:3}]},"m06/p17/s1":{markdown:`## 17. Hands-on practical labs

Use a disposable Linux VM or test EC2 instance. For partitioning, LVM, and RAID exercises, attach separate empty disks or use carefully isolated loopback devices. Never experiment on the root disk.

**Storage management lab tracker**

Eight practical labs, with 40 tasks in total.

### Lab 1 · Disk discovery

- Inspect disks with lsblk

- Identify root and data devices

- Inspect filesystem UUIDs with blkid

- View mounted filesystems with findmnt

- Explain disk vs partition vs filesystem
`,html:`<h3 id="theory-17-hands-on-practical-labs">17. Hands-on practical labs</h3><p>Use a disposable Linux VM or test EC2 instance. For partitioning, LVM, and RAID exercises, attach separate empty disks or use carefully isolated loopback devices. Never experiment on the root disk.</p>
<p><strong>Storage management lab tracker</strong></p>
<p>Eight practical labs, with 40 tasks in total.</p>
<h4 id="theory-lab-1-disk-discovery">Lab 1 · Disk discovery</h4><ul>
<li><p>Inspect disks with lsblk</p>
</li>
<li><p>Identify root and data devices</p>
</li>
<li><p>Inspect filesystem UUIDs with blkid</p>
</li>
<li><p>View mounted filesystems with findmnt</p>
</li>
<li><p>Explain disk vs partition vs filesystem</p>
</li>
</ul>
`,headings:[{id:"theory-17-hands-on-practical-labs",label:"17. Hands-on practical labs",depth:2},{id:"theory-lab-1-disk-discovery",label:"Lab 1 · Disk discovery",depth:3}]},"m06/p17/s2":{markdown:`### Lab 2 · Partition management

- Attach a disposable test disk

- Inspect its existing signatures and partitions

- Create a GPT partition table

- Create a partition using fdisk or parted

- Verify the resulting partition layout
`,html:`<h3 id="theory-lab-2-partition-management">Lab 2 · Partition management</h3><ul>
<li><p>Attach a disposable test disk</p>
</li>
<li><p>Inspect its existing signatures and partitions</p>
</li>
<li><p>Create a GPT partition table</p>
</li>
<li><p>Create a partition using fdisk or parted</p>
</li>
<li><p>Verify the resulting partition layout</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-partition-management",label:"Lab 2 · Partition management",depth:3}]},"m06/p17/s3":{markdown:`### Lab 3 · Filesystems and mounts

- Create an ext4 filesystem on a lab partition

- Create a mount point

- Mount and verify the filesystem

- Inspect UUID and mount options

- Configure and safely test an fstab entry
`,html:`<h3 id="theory-lab-3-filesystems-and-mounts">Lab 3 · Filesystems and mounts</h3><ul>
<li><p>Create an ext4 filesystem on a lab partition</p>
</li>
<li><p>Create a mount point</p>
</li>
<li><p>Mount and verify the filesystem</p>
</li>
<li><p>Inspect UUID and mount options</p>
</li>
<li><p>Configure and safely test an fstab entry</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-filesystems-and-mounts",label:"Lab 3 · Filesystems and mounts",depth:3}]},"m06/p17/s4":{markdown:`### Lab 4 · LVM

- Initialize a disposable PV

- Create a VG and LV

- Format and mount the LV

- Expand the LV and filesystem

- Verify capacity and clean up safely
`,html:`<h3 id="theory-lab-4-lvm">Lab 4 · LVM</h3><ul>
<li><p>Initialize a disposable PV</p>
</li>
<li><p>Create a VG and LV</p>
</li>
<li><p>Format and mount the LV</p>
</li>
<li><p>Expand the LV and filesystem</p>
</li>
<li><p>Verify capacity and clean up safely</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-lvm",label:"Lab 4 · LVM",depth:3}]},"m06/p17/s5":{markdown:`### Lab 5 · RAID

- Identify two disposable disks

- Create a test RAID 1 array

- Inspect array synchronization

- Create and mount a filesystem

- Explain degraded state and recovery planning
`,html:`<h3 id="theory-lab-5-raid">Lab 5 · RAID</h3><ul>
<li><p>Identify two disposable disks</p>
</li>
<li><p>Create a test RAID 1 array</p>
</li>
<li><p>Inspect array synchronization</p>
</li>
<li><p>Create and mount a filesystem</p>
</li>
<li><p>Explain degraded state and recovery planning</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-raid",label:"Lab 5 · RAID",depth:3}]},"m06/p17/s6":{markdown:`### Lab 6 · Monitoring

- Compare df, du and lsblk

- Inspect inode usage

- Install and use iostat

- Identify large directories

- Investigate a simulated capacity problem
`,html:`<h3 id="theory-lab-6-monitoring">Lab 6 · Monitoring</h3><ul>
<li><p>Compare df, du and lsblk</p>
</li>
<li><p>Inspect inode usage</p>
</li>
<li><p>Install and use iostat</p>
</li>
<li><p>Identify large directories</p>
</li>
<li><p>Investigate a simulated capacity problem</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-monitoring",label:"Lab 6 · Monitoring",depth:3}]},"m06/p17/s7":{markdown:`### Lab 7 · AWS EBS

- Create and attach a disposable EBS volume

- Identify the Linux device

- Format and mount it

- Expand volume capacity and grow the filesystem

- Create a snapshot and verify recovery steps
`,html:`<h3 id="theory-lab-7-aws-ebs">Lab 7 · AWS EBS</h3><ul>
<li><p>Create and attach a disposable EBS volume</p>
</li>
<li><p>Identify the Linux device</p>
</li>
<li><p>Format and mount it</p>
</li>
<li><p>Expand volume capacity and grow the filesystem</p>
</li>
<li><p>Create a snapshot and verify recovery steps</p>
</li>
</ul>
`,headings:[{id:"theory-lab-7-aws-ebs",label:"Lab 7 · AWS EBS",depth:3}]},"m06/p17/s8":{markdown:`### Lab 8 · Incident response

- Diagnose an unmounted filesystem

- Investigate a full filesystem

- Inspect I/O latency

- Review filesystem-related kernel logs

- Document root cause, recovery and prevention

 
`,html:`<h3 id="theory-lab-8-incident-response">Lab 8 · Incident response</h3><ul>
<li><p>Diagnose an unmounted filesystem</p>
</li>
<li><p>Investigate a full filesystem</p>
</li>
<li><p>Inspect I/O latency</p>
</li>
<li><p>Review filesystem-related kernel logs</p>
</li>
<li><p>Document root cause, recovery and prevention</p>
</li>
</ul>
`,headings:[{id:"theory-lab-8-incident-response",label:"Lab 8 · Incident response",depth:3}]},"m06/p18/s1":{markdown:`## 18. Storage management interview questions

Try answering each question before checking the relevant section.

- What is the difference between a disk, partition and filesystem?

- What is the difference between MBR and GPT?

- What is the difference between ext4 and XFS?

- What is the purpose of /etc/fstab?

- Why use UUID instead of /dev/sdb in fstab?

- What are PV, VG and LV in LVM?

- Can an XFS filesystem be shrunk?

- What is the difference between RAID 0 and RAID 1?

- Why is RAID not a backup?

- What is the difference between df and du?

- Why can df show full space while du shows less usage?

- What is inode exhaustion?

- How do you expand an EBS-backed filesystem?

- What is the difference between IOPS and throughput?

- What should you do when a filesystem becomes read-only unexpectedly?
`,html:`<h3 id="theory-18-storage-management-interview-questions">18. Storage management interview questions</h3><p>Try answering each question before checking the relevant section.</p>
<ul>
<li><p>What is the difference between a disk, partition and filesystem?</p>
</li>
<li><p>What is the difference between MBR and GPT?</p>
</li>
<li><p>What is the difference between ext4 and XFS?</p>
</li>
<li><p>What is the purpose of /etc/fstab?</p>
</li>
<li><p>Why use UUID instead of /dev/sdb in fstab?</p>
</li>
<li><p>What are PV, VG and LV in LVM?</p>
</li>
<li><p>Can an XFS filesystem be shrunk?</p>
</li>
<li><p>What is the difference between RAID 0 and RAID 1?</p>
</li>
<li><p>Why is RAID not a backup?</p>
</li>
<li><p>What is the difference between df and du?</p>
</li>
<li><p>Why can df show full space while du shows less usage?</p>
</li>
<li><p>What is inode exhaustion?</p>
</li>
<li><p>How do you expand an EBS-backed filesystem?</p>
</li>
<li><p>What is the difference between IOPS and throughput?</p>
</li>
<li><p>What should you do when a filesystem becomes read-only unexpectedly?</p>
</li>
</ul>
`,headings:[{id:"theory-18-storage-management-interview-questions",label:"18. Storage management interview questions",depth:2}]},"m06/p19/s1":{markdown:"## 19. Essential command reference\n\n| Category              | Commands                                                            |\n| --------------------- | ------------------------------------------------------------------- |\n| Disk discovery        | `lsblk`, `blkid`, `fdisk -l`                                        |\n| Partitioning          | `fdisk`, `parted`, `partprobe`                                      |\n| Filesystem creation   | `mkfs.ext4`, `mkfs.xfs`                                             |\n| Filesystem inspection | `tune2fs`, `xfs_info`, `file -s`                                    |\n| Mounting              | `mount`, `umount`, `findmnt`                                        |\n| Storage usage         | `df`, `du`, `ncdu`                                                  |\n| LVM                   | `pvs`, `vgs`, `lvs`, `pvcreate`, `vgcreate`, `lvcreate`, `lvextend` |\n| RAID                  | `mdadm`, `/proc/mdstat`                                             |\n| Performance           | `iostat`, `iotop`, `vmstat`, `pidstat`                              |\n| Open files            | `lsof`, `fuser`                                                     |\n| Filesystem repair     | `e2fsck`, `xfs_repair`                                              |\n| Logs                  | `journalctl -k`, `dmesg`                                            |\n",html:`<h3 id="theory-19-essential-command-reference">19. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Category</th>
<th>Commands</th>
</tr>
</thead>
<tbody><tr>
<td>Disk discovery</td>
<td><code>lsblk</code>, <code>blkid</code>, <code>fdisk -l</code></td>
</tr>
<tr>
<td>Partitioning</td>
<td><code>fdisk</code>, <code>parted</code>, <code>partprobe</code></td>
</tr>
<tr>
<td>Filesystem creation</td>
<td><code>mkfs.ext4</code>, <code>mkfs.xfs</code></td>
</tr>
<tr>
<td>Filesystem inspection</td>
<td><code>tune2fs</code>, <code>xfs_info</code>, <code>file -s</code></td>
</tr>
<tr>
<td>Mounting</td>
<td><code>mount</code>, <code>umount</code>, <code>findmnt</code></td>
</tr>
<tr>
<td>Storage usage</td>
<td><code>df</code>, <code>du</code>, <code>ncdu</code></td>
</tr>
<tr>
<td>LVM</td>
<td><code>pvs</code>, <code>vgs</code>, <code>lvs</code>, <code>pvcreate</code>, <code>vgcreate</code>, <code>lvcreate</code>, <code>lvextend</code></td>
</tr>
<tr>
<td>RAID</td>
<td><code>mdadm</code>, <code>/proc/mdstat</code></td>
</tr>
<tr>
<td>Performance</td>
<td><code>iostat</code>, <code>iotop</code>, <code>vmstat</code>, <code>pidstat</code></td>
</tr>
<tr>
<td>Open files</td>
<td><code>lsof</code>, <code>fuser</code></td>
</tr>
<tr>
<td>Filesystem repair</td>
<td><code>e2fsck</code>, <code>xfs_repair</code></td>
</tr>
<tr>
<td>Logs</td>
<td><code>journalctl -k</code>, <code>dmesg</code></td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-19-essential-command-reference",label:"19. Essential command reference",depth:2}]},"m06/p20/s1":{markdown:`## 20. Final capstone — Production-style EC2 storage architecture

Design a Linux application server with separate operating-system, application-data, and backup responsibilities.

| Capstone component | Responsibility |
| --- | --- |
| AWS EC2 Linux instance | Ubuntu or Amazon Linux 2023 |
| Root EBS volume | OS, packages and services |
| Data EBS volume | Application data on ext4/XFS |
| Monitoring | Capacity, IOPS and latency |
| Backup | EBS snapshots and restore tests |

Your capstone should demonstrate correct device discovery, persistent mounts, filesystem growth, storage monitoring, backup creation, and a tested recovery procedure.

For an advanced version, introduce LVM on the data volume and automate capacity monitoring using CloudWatch or Prometheus.

### Production readiness checklist

By the end of this module, you should be able to:

- Identify block devices and distinguish them from partitions, filesystems, and mount points.
- Create and inspect GPT partitions safely.
- Format, mount, and persist ext4/XFS filesystems.
- Create and expand LVM storage.
- Explain RAID 0, 1, 5, 6, and 10, including failure risks.
- Monitor capacity, inodes, throughput, and I/O latency.
- Diagnose full filesystems, failed mounts, and slow storage.
- Expand EBS-backed filesystems without reformatting them.
- Design backup and recovery procedures for production workloads.

**Key engineering principle:** Storage availability, durability, performance, and recoverability are different properties. A good production design must address all four.

**Next module: Linux Network Management** — \`ip\`, \`ss\`, \`ping\`, \`traceroute\`, \`dig\`, \`nslookup\`, DNS configuration, routing tables, network interfaces, TCP/UDP troubleshooting, firewalls, and production networking diagnostics.
`,html:`<h3 id="theory-20-final-capstone-production-style-ec2-storage-architecture">20. Final capstone — Production-style EC2 storage architecture</h3><p>Design a Linux application server with separate operating-system, application-data, and backup responsibilities.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Capstone component</th>
<th>Responsibility</th>
</tr>
</thead>
<tbody><tr>
<td>AWS EC2 Linux instance</td>
<td>Ubuntu or Amazon Linux 2023</td>
</tr>
<tr>
<td>Root EBS volume</td>
<td>OS, packages and services</td>
</tr>
<tr>
<td>Data EBS volume</td>
<td>Application data on ext4/XFS</td>
</tr>
<tr>
<td>Monitoring</td>
<td>Capacity, IOPS and latency</td>
</tr>
<tr>
<td>Backup</td>
<td>EBS snapshots and restore tests</td>
</tr>
</tbody></table>
</div>
<p>Your capstone should demonstrate correct device discovery, persistent mounts, filesystem growth, storage monitoring, backup creation, and a tested recovery procedure.</p>
<p>For an advanced version, introduce LVM on the data volume and automate capacity monitoring using CloudWatch or Prometheus.</p>
<h4 id="theory-production-readiness-checklist">Production readiness checklist</h4><p>By the end of this module, you should be able to:</p>
<ul>
<li>Identify block devices and distinguish them from partitions, filesystems, and mount points.</li>
<li>Create and inspect GPT partitions safely.</li>
<li>Format, mount, and persist ext4/XFS filesystems.</li>
<li>Create and expand LVM storage.</li>
<li>Explain RAID 0, 1, 5, 6, and 10, including failure risks.</li>
<li>Monitor capacity, inodes, throughput, and I/O latency.</li>
<li>Diagnose full filesystems, failed mounts, and slow storage.</li>
<li>Expand EBS-backed filesystems without reformatting them.</li>
<li>Design backup and recovery procedures for production workloads.</li>
</ul>
<p><strong>Key engineering principle:</strong> Storage availability, durability, performance, and recoverability are different properties. A good production design must address all four.</p>
<p><strong>Next module: Linux Network Management</strong> — <code>ip</code>, <code>ss</code>, <code>ping</code>, <code>traceroute</code>, <code>dig</code>, <code>nslookup</code>, DNS configuration, routing tables, network interfaces, TCP/UDP troubleshooting, firewalls, and production networking diagnostics.</p>
`,headings:[{id:"theory-20-final-capstone-production-style-ec2-storage-architecture",label:"20. Final capstone — Production-style EC2 storage architecture",depth:2},{id:"theory-production-readiness-checklist",label:"Production readiness checklist",depth:3}]}},t=[{id:"l_6_guide",routes:["m06/overview/s1","m06/p1/s1","m06/p1/s2","m06/p2/s1","m06/p2/s2","m06/p2/s3","m06/p2/s4","m06/p2/s5","m06/p3/s1","m06/p4/s1","m06/p4/s2","m06/p5/s1","m06/p6/s1","m06/p6/s2","m06/p6/s3","m06/p6/s4","m06/p6/s5","m06/p6/s6","m06/p6/s7","m06/p7/s1","m06/p7/s2","m06/p7/s3","m06/p7/s4","m06/p8/s1","m06/p8/s2","m06/p8/s3","m06/p9/s1","m06/p9/s2","m06/p9/s3","m06/p9/s4","m06/p9/s5","m06/p9/s6","m06/p9/s7","m06/p9/s8","m06/p10/s1","m06/p10/s2","m06/p11/s1","m06/p11/s2","m06/p11/s3","m06/p11/s4","m06/p11/s5","m06/p12/s1","m06/p12/s2","m06/p12/s3","m06/p12/s4","m06/p13/s1","m06/p13/s2","m06/p13/s3","m06/p13/s4","m06/p14/s1","m06/p14/s2","m06/p14/s3","m06/p14/s4","m06/p14/s5","m06/p15/s1","m06/p15/s2","m06/p15/s3","m06/p15/s4","m06/p15/s5","m06/p15/s6","m06/p16/s1","m06/p16/s2","m06/p16/s3","m06/p16/s4","m06/p16/s5","m06/p16/s6","m06/p17/s1","m06/p17/s2","m06/p17/s3","m06/p17/s4","m06/p17/s5","m06/p17/s6","m06/p17/s7","m06/p17/s8","m06/p18/s1","m06/p19/s1","m06/p20/s1"],characters:41835}],n={pages:e,sources:t};export{n as default,e as pages,t as sources};

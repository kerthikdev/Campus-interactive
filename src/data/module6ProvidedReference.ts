// User-supplied Module 6, formatted as one complete guide.
export const module6ProvidedReference = `# Linux Administration Masterclass — Module 6: Disk & Storage Management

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

## 1. Linux storage fundamentals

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

### 1.2 Linux device naming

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

## 2. Discover disks and storage devices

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

### 2.2 \`blkid\`

\`\`\`bash
sudo blkid
\`\`\`

Example:

\`\`\`text
/dev/nvme1n1p1: UUID="..." TYPE="xfs" PARTUUID="..."
\`\`\`

\`UUID\` identifies a filesystem, while \`PARTUUID\` identifies a partition. They are not interchangeable concepts.

### 2.3 \`fdisk -l\`

\`\`\`bash
sudo fdisk -l
\`\`\`

Shows disk geometry, partition tables and partition information.

### 2.4 \`findmnt\`

\`\`\`bash
findmnt
\`\`\`

Inspect the filesystem containing a specific path:

\`\`\`bash
findmnt -T /var/log
\`\`\`

This is particularly useful when diagnosing which mounted volume contains an application's data.

### 2.5 \`wipefs\` — inspect signatures

Read-only inspection:

\`\`\`bash
sudo wipefs -n /dev/nvme1n1
\`\`\`

This displays recognized filesystem, RAID, or partition-table signatures without erasing them.

Do not use \`wipefs -a\` casually: it removes signatures and can make existing storage inaccessible.

## 3. Partition tables — MBR vs GPT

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

## 4. Partition management with \`fdisk\`

\`fdisk\` is an interactive partition-management utility.

### 4.1 Inspect a disk

\`\`\`bash
sudo fdisk -l /dev/nvme1n1
\`\`\`

### 4.2 Create a partition — disposable disk only

**Warning:** The following workflow modifies a disk. Use it only on a verified empty lab disk.

\`\`\`text
sudo fdisk /dev/nvme1n1
\`\`\`

Typical interactive choices:

| Key | Function                             |
| --- | ------------------------------------ |
| \`p\` | Print partition table                |
| \`g\` | Create GPT partition table           |
| \`n\` | Create new partition                 |
| \`d\` | Delete partition                     |
| \`t\` | Change partition type                |
| \`w\` | Write changes to disk                |
| \`q\` | Quit without writing pending changes |

Example workflow for an empty disk:

1. Enter \`p\` to inspect.
2. Enter \`g\` to create a GPT partition table, only if the disk is intentionally disposable.
3. Enter \`n\` to create a partition.
4. Accept or specify partition boundaries.
5. Enter \`p\` to review.
6. Enter \`w\` to commit.

The \`g\` action replaces the existing partition table. Never run it on a disk containing data you need.

After writing, verify:

\`\`\`bash
lsblk -f
\`\`\`

If the kernel cannot reread the partition table because the disk is busy, investigate before proceeding. Do not force changes on a mounted production disk.

## 5. Partition management with \`parted\`

\`parted\` is useful for scripted or interactive partition operations.

Inspect:

\`\`\`bash
sudo parted /dev/nvme1n1 print
\`\`\`

For an empty disposable lab disk, create GPT metadata and a partition:

\`\`\`text
sudo parted -s /dev/nvme1n1 mklabel gpt
sudo parted -s -a optimal /dev/nvme1n1 mkpart primary 1MiB 100%
\`\`\`

Verify:

\`\`\`bash
lsblk /dev/nvme1n1
\`\`\`

The resulting partition will typically be:

\`\`\`text
/dev/nvme1n1p1
\`\`\`

The \`mklabel\` command is destructive to existing partition metadata.

### \`fdisk\` vs \`parted\`

| Tool        | Strength                                 |
| ----------- | ---------------------------------------- |
| \`fdisk\`     | Familiar interactive partition editing   |
| \`parted\`    | Convenient scripted partition operations |
| \`lsblk\`     | Safe discovery and verification          |
| \`blkid\`     | Filesystem identity and metadata         |
| \`wipefs -n\` | Non-destructive signature inspection     |

## 6. Linux filesystems — ext4 and XFS

A filesystem organizes data into files, directories, metadata, and allocation structures.

Two common Linux filesystems are ext4 and XFS.

### ext4

Mature, general-purpose journaling filesystem widely used on Linux.

Supports online growth and offline shrinking with appropriate tools.

### XFS

High-performance journaling filesystem suited to many large filesystems and concurrent workloads.

Supports online growth but not supported shrinking in normal Linux administration.

### 6.1 ext4 vs XFS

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

### 6.2 Create an ext4 filesystem

On a disposable partition:

\`\`\`text
sudo mkfs.ext4 /dev/nvme1n1p1
\`\`\`

### 6.3 Create an XFS filesystem

Alternatively, on that same disposable partition:

\`\`\`text
sudo mkfs.xfs /dev/nvme1n1p1
\`\`\`

Choose **one** filesystem. Do not execute both commands on a partition containing data you want to keep.

### 6.4 Filesystem metadata

Inspect ext4:

\`\`\`bash
sudo tune2fs -l /dev/nvme1n1p1
\`\`\`

Inspect XFS after mounting:

\`\`\`bash
xfs_info /data
\`\`\`

### 6.5 What is journaling?

Journaling records selected filesystem metadata changes so that the filesystem can recover its structural consistency more efficiently after certain crashes.

It does **not** guarantee that the latest application data was committed or that databases will be consistent without their own durability mechanisms.

Journaling is not a backup system.

## 7. Mounting and unmounting

A filesystem must normally be mounted into the directory tree before applications can access its files.

### 7.1 Create a mount point

\`\`\`bash
sudo mkdir -p /data
\`\`\`

### 7.2 Mount a filesystem

Assuming the disposable partition already contains a valid filesystem:

\`\`\`text
sudo mount /dev/nvme1n1p1 /data
\`\`\`

Verify:

\`\`\`bash
findmnt /data
df -h /data
\`\`\`

### 7.3 Unmount

\`\`\`text
sudo umount /data
\`\`\`

The command is \`umount\`, not \`unmount\`.

If the filesystem is busy, investigate:

\`\`\`bash
sudo fuser -vm /data
\`\`\`

Or:

\`\`\`bash
sudo lsof +f -- /data
\`\`\`

Do not force an unmount while applications are actively writing important data.

### 7.4 Temporary vs persistent mounting

A manual mount may not survive a reboot.

Persistent mounts are commonly configured through \`/etc/fstab\` or systemd mount units.

## 8. \`/etc/fstab\` — persistent mounts

\`/etc/fstab\` describes filesystems that may be mounted automatically or through system utilities.

Example:

\`\`\`text
UUID=11111111-2222-3333-4444-555555555555 /data xfs defaults,nofail 0 0
\`\`\`

The UUID above is illustrative. Use the real UUID from your own filesystem.

### 8.1 Understand the six fields

| Field       | Meaning                          |
| ----------- | -------------------------------- |
| Device      | UUID, label or device path       |
| Mount point | Directory where mounted          |
| Filesystem  | \`ext4\`, \`xfs\`, etc.              |
| Options     | \`defaults\`, \`nofail\`, and others |
| Dump        | Legacy dump backup setting       |
| Pass        | Filesystem check order/setting   |

For ext4 root filesystems, the last field is commonly \`1\`. For additional ext4 filesystems, it may be \`2\`. XFS filesystems typically use \`0\` because \`fsck.xfs\` does not perform a conventional boot-time check.

### 8.2 Safe configuration procedure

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

### 8.3 Important mount options

| Option    | Meaning                                                    |
| --------- | ---------------------------------------------------------- |
| \`ro\`      | Read-only                                                  |
| \`rw\`      | Read-write                                                 |
| \`noexec\`  | Restrict direct execution from filesystem                  |
| \`nosuid\`  | Ignore setuid/setgid effects                               |
| \`nodev\`   | Do not interpret device files as devices                   |
| \`nofail\`  | Avoid treating absence of mount as a fatal boot dependency |
| \`noatime\` | Disable normal access-time updates                         |
| \`discard\` | Request discard/TRIM behavior where supported              |

\`noexec\` is a defense-in-depth control, not a complete guarantee that readable code cannot be interpreted or executed through other mechanisms.

**Production warning:** An incorrect \`/etc/fstab\` entry can cause boot delays, emergency mode, or unavailable application storage. For optional cloud data volumes, \`nofail\` and suitable systemd timeout options may be appropriate, but an application that requires the volume must not start before its storage is available.

## 9. LVM — Logical Volume Manager

LVM provides a flexible storage abstraction that allows administrators to allocate, expand, and manage logical storage without depending directly on fixed partition boundaries.

### 9.1 Why use LVM?

Imagine an application initially needs 20 GiB of storage. Six months later, it needs 100 GiB.

With LVM, you can potentially add capacity to a volume group and expand a logical volume without rebuilding the application filesystem.

LVM also supports snapshots, multiple physical volumes, and other storage layouts.

### 9.2 LVM architecture

\`\`\`text
Lab disk /dev/sdb -> PV 1 --+
                           +-> VG vgdata -> LV lvapp -> filesystem /app
Lab disk /dev/sdc -> PV 2 --+             -> LV lvlogs -> filesystem /logs
\`\`\`

The physical volumes contribute storage extents to the volume group; logical volumes allocate from that pool.

### 9.3 The three LVM components

| Component       | Abbreviation | Purpose                                  |
| --------------- | ------------ | ---------------------------------------- |
| Physical Volume | PV           | Disk or partition initialized for LVM    |
| Volume Group    | VG           | Storage pool formed from PVs             |
| Logical Volume  | LV           | Allocated virtual block device from a VG |

### 9.4 Inspect existing LVM storage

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

### 9.5 Create an LVM volume — disposable lab disk only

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

### 9.6 Expand a logical volume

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

### 9.7 Add another physical volume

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

### 9.8 Shrinking LVM storage

Shrinking is riskier than expansion.

For ext4, a safe procedure generally requires stopping applications, unmounting, checking the filesystem, shrinking the filesystem, and then shrinking the logical volume.

For XFS, normal in-place shrinking is not supported.

Never reduce the LV below the size of its filesystem. This can permanently destroy data.

## 10. LVM snapshots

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

### 10.2 Important limitations

- A snapshot is not an independent off-host backup.
- Classic snapshots can become invalid when their copy-on-write space fills.
- Snapshots may be crash-consistent rather than application-consistent.
- Databases may require flushing, quiescing, or database-native backup procedures.
- Snapshots can increase I/O overhead and consume storage.

**Production recommendation:** Use snapshots as part of a backup strategy, not as the entire strategy. Maintain independently recoverable backups and test restoration.

## 11. RAID — Redundant Array of Independent Disks

RAID combines multiple storage devices to improve availability, performance, or both, depending on the level.

It is commonly implemented using hardware controllers, Linux \`mdadm\`, or other storage systems.

### 11.1 RAID 0 — striping

| Disk 1 | Disk 2 |
| --- | --- |
| A1 | A2 |
| B1 | B2 |
| C1 | C2 |

RAID 0 provides no disk fault tolerance. Failure of either disk can destroy access to the striped dataset.

### 11.2 RAID 1 — mirroring

| Disk 1 | Disk 2 |
| --- | --- |
| A | A |
| B | B |
| C | C |

In a healthy two-disk RAID 1 array, either disk can fail without immediately losing access to the mirrored data.

### 11.3 RAID level comparison

| RAID    | Minimum disks | Usable capacity with equal-sized disks | Fault tolerance                        |
| ------- | ------------- | -------------------------------------- | -------------------------------------- |
| RAID 0  | 2             | \`N × S\`                       | None                                   |
| RAID 1  | 2             | Commonly \`S\` for a two-disk mirror | One disk in a two-disk mirror          |
| RAID 5  | 3             | \`(N-1)× S\`                    | One disk                               |
| RAID 6  | 4             | \`(N-2)× S\`                    | Two disks                              |
| RAID 10 | 4             | Commonly \`(N/2)× S\`           | Depends on which mirrored members fail |

Here \`N\` is the number of disks and \`S\` is the capacity of each equal-sized disk. The formulas are simplified and exclude metadata and implementation overhead.

### 11.4 RAID capacity example

For RAID 5 using four equal-sized 100 GiB disks:

| Measurement | Simplified capacity |
| --- | --- |
| Raw capacity | 400 GiB |
| RAID 5 usable capacity | 300 GiB |

The formula is \`(N - 1) × S\`, excluding metadata and implementation overhead. RAID 1 can be modeled as a full mirror of the selected disks; RAID 10 as paired mirrors. Actual layouts and usable capacity may vary.

### 11.5 RAID is not backup

RAID may protect against certain disk failures, but it does not protect against accidental deletion, ransomware, application corruption, or all multi-disk failures.

For example, deleting a file from a RAID 1 array deletes it from the mirrored filesystem as well.

You still need independent backups.

## 12. Linux software RAID with \`mdadm\`

\`mdadm\` manages Linux MD software RAID arrays.

### 12.1 Inspect RAID status

\`\`\`bash
cat /proc/mdstat
\`\`\`

Inspect an array:

\`\`\`bash
sudo mdadm --detail /dev/md0
\`\`\`

### 12.2 Create RAID 1 — disposable disks only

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

### 12.3 Monitor RAID health

\`\`\`bash
cat /proc/mdstat
\`\`\`

\`\`\`bash
sudo mdadm --detail /dev/md0
\`\`\`

Important states include clean, degraded, recovering, and resyncing.

A degraded array may continue operating, but its protection against further disk failures is reduced.

### 12.4 Production RAID considerations

A production RAID configuration needs persistent assembly metadata, monitoring, alerting, and a documented disk-replacement procedure.

Do not deliberately fail a member of a production array merely to practice recovery.

For cloud deployments, also consider whether application-level replication, managed storage, or database replication provides a better reliability model than host-managed RAID.

## 13. Storage monitoring: \`df\`, \`du\`, and \`lsblk\`

These three commands answer different questions.

| Command | Main question                                                |
| ------- | ------------------------------------------------------------ |
| \`df\`    | How much space is used and available on mounted filesystems? |
| \`du\`    | How much storage is attributed to files and directories?     |
| \`lsblk\` | Which block devices exist, and how are they organized?       |

### 13.1 \`df\`

\`\`\`bash
df -h
\`\`\`

Illustrative output:

\`\`\`text
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1   30G   22G  8.0G  74% /
/dev/nvme1n1p1  100G   40G   60G  40% /data
\`\`\`

Check a specific mount:

\`\`\`bash
df -h /data
\`\`\`

Check inode usage:

\`\`\`bash
df -i
\`\`\`

### 13.2 \`du\`

Check directory usage:

\`\`\`bash
sudo du -sh /var/log
\`\`\`

Inspect immediate children:

\`\`\`bash
sudo du -h --max-depth=1 /var/log
\`\`\`

Find large directories:

\`\`\`bash
sudo du -x -h --max-depth=1 /var | sort -h
\`\`\`

\`-x\` keeps \`du\` on the same filesystem.

Be cautious when running large recursive scans on busy production storage because they can generate significant metadata I/O.

### 13.3 \`lsblk\`

\`\`\`bash
lsblk -f
\`\`\`

Show block device sizes:

\`\`\`bash
lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS
\`\`\`

### 13.4 \`df\` vs \`du\` mismatch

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

## 14. Advanced storage monitoring and performance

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

### 14.2 \`iostat\`

Install on Ubuntu:

\`\`\`bash
sudo apt install sysstat
\`\`\`

On Amazon Linux 2023:

\`\`\`bash
sudo dnf install sysstat
\`\`\`

Monitor devices:

\`\`\`bash
iostat -xz 1
\`\`\`

Important fields may include:

- \`r/s\` — read operations per second.
- \`w/s\` — write operations per second.
- \`rkB/s\` and \`wkB/s\` — throughput.
- \`r_await\` and \`w_await\` — average read/write request latency.
- \`aqu-sz\` — average queue size.
- \`%util\` — proportion of time the device reported activity.

The exact fields depend on the installed \`sysstat\` version.

**Important:** \`%util\` approaching 100% does not universally prove saturation, especially with modern parallel NVMe devices.

### 14.3 \`iotop\`

Where installed and supported:

\`\`\`bash
sudo iotop -o
\`\`\`

This can help identify processes generating I/O.

For deeper investigation, Linux tools such as \`pidstat\`, \`sar\`, \`blktrace\`, and eBPF-based tracing can provide additional information.

### 14.4 Inode exhaustion

A filesystem can run out of available inodes even when free disk capacity remains.

Check:

\`\`\`bash
df -i
\`\`\`

This is especially relevant to filesystems with a fixed inode population, such as ext4.

A directory containing millions of small files can exhaust available inodes.

XFS allocates inode structures differently, so its behavior is not identical.

### 14.5 Monitoring thresholds

For an illustrative production policy:

| Metric             | Warning                 | Critical                |
| ------------------ | ----------------------- | ----------------------- |
| Filesystem usage   | 80%                     | 90%                     |
| Inode usage        | 80%                     | 90%                     |
| Available capacity | Forecast-based          | Imminent exhaustion     |
| I/O latency        | Above workload baseline | Sustained SLO violation |

These are starting points, not universal thresholds.

For a rapidly growing filesystem, alerting at 80% may be too late. Capacity forecasts and time-to-full alerts are often more useful.

## 15. AWS EBS — Cloud storage management

Amazon Elastic Block Store (EBS) provides persistent block storage for EC2 instances.

An EBS volume appears to Linux as a block device. You can partition, format, mount, and monitor it using familiar Linux tools.

### 15.1 AWS storage architecture

| Cloud storage layer | Purpose |
| --- | --- |
| Amazon EC2 instance | Linux operating system |
| Attached EBS volume | Persistent network-attached block storage |
| Linux block device | For example, /dev/nvme1n1 |
| Filesystem mounted at /data | Application reads and writes files |

### 15.2 EBS volume types

Common EBS types include:

| Type  | General purpose                                   |
| ----- | ------------------------------------------------- |
| \`gp3\` | General-purpose SSD with configurable performance |
| \`gp2\` | Older general-purpose SSD                         |
| \`io2\` | Provisioned IOPS SSD for demanding workloads      |
| \`st1\` | Throughput-optimized HDD                          |
| \`sc1\` | Cold HDD for infrequently accessed workloads      |

Performance capabilities, availability, and pricing should be checked against current AWS documentation when selecting a volume.

### 15.3 Attach and discover a new EBS volume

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

### 15.4 Expand an EBS volume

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

### 15.5 EBS snapshots and backups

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

### 15.6 EBS vs instance store

| EBS                                                               | EC2 instance store                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| Persistent block storage independent of normal instance lifecycle | Ephemeral storage tied to instance hardware/lifecycle                |
| Supports EBS snapshots                                            | No native EBS snapshot capability for instance-store data            |
| Can generally be detached/reattached within supported constraints | Cannot be treated as detachable persistent storage                   |
| Common for OS, application and database volumes                   | Useful for temporary data, caches and high-performance scratch space |

Instance-store data can be lost when the underlying instance is stopped, terminated, or its hardware fails, depending on the instance type and lifecycle event.

## 16. Production storage troubleshooting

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

### Scenario 2 — Filesystem becomes read-only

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

### Scenario 3 — Disk exists but application cannot access data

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

### Scenario 4 — High disk latency

Symptoms include slow database queries, delayed API responses, or processes stuck in I/O waits.

Inspect:

\`\`\`bash
iostat -xz 1
vmstat 1
\`\`\`

Then correlate with application metrics, storage metrics, and cloud-provider volume performance.

Potential causes include exhausted provisioned IOPS, throughput limits, excessive random I/O, or application-level write amplification.

### Scenario 5 — EBS volume expanded but filesystem remains small

Compare:

\`\`\`bash
lsblk
df -h
\`\`\`

If the block device is larger than the filesystem, determine whether the layout uses partitions or LVM.

Then grow the correct layers in order.

Do not format the volume again: formatting would destroy existing filesystem contents.

### Scenario 6 — Filesystem corruption

Potential symptoms include mount failures, kernel I/O errors, and filesystem metadata errors.

The recovery approach depends on the filesystem.

For ext4, \`e2fsck\` is normally run on an unmounted filesystem.

For XFS, \`xfs_repair\` is normally run on an unmounted filesystem, and repair options must be chosen carefully.

Before repair, preserve recoverable data or create an appropriate snapshot where possible. Filesystem repair can involve data loss, particularly when metadata is badly damaged.

## 17. Hands-on practical labs

Use a disposable Linux VM or test EC2 instance. For partitioning, LVM, and RAID exercises, attach separate empty disks or use carefully isolated loopback devices. Never experiment on the root disk.

**Storage management lab tracker**

Eight practical labs, with 40 tasks in total.

### Lab 1 · Disk discovery

- Inspect disks with lsblk

- Identify root and data devices

- Inspect filesystem UUIDs with blkid

- View mounted filesystems with findmnt

- Explain disk vs partition vs filesystem

### Lab 2 · Partition management

- Attach a disposable test disk

- Inspect its existing signatures and partitions

- Create a GPT partition table

- Create a partition using fdisk or parted

- Verify the resulting partition layout

### Lab 3 · Filesystems and mounts

- Create an ext4 filesystem on a lab partition

- Create a mount point

- Mount and verify the filesystem

- Inspect UUID and mount options

- Configure and safely test an fstab entry

### Lab 4 · LVM

- Initialize a disposable PV

- Create a VG and LV

- Format and mount the LV

- Expand the LV and filesystem

- Verify capacity and clean up safely

### Lab 5 · RAID

- Identify two disposable disks

- Create a test RAID 1 array

- Inspect array synchronization

- Create and mount a filesystem

- Explain degraded state and recovery planning

### Lab 6 · Monitoring

- Compare df, du and lsblk

- Inspect inode usage

- Install and use iostat

- Identify large directories

- Investigate a simulated capacity problem

### Lab 7 · AWS EBS

- Create and attach a disposable EBS volume

- Identify the Linux device

- Format and mount it

- Expand volume capacity and grow the filesystem

- Create a snapshot and verify recovery steps

### Lab 8 · Incident response

- Diagnose an unmounted filesystem

- Investigate a full filesystem

- Inspect I/O latency

- Review filesystem-related kernel logs

- Document root cause, recovery and prevention

 

## 18. Storage management interview questions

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

## 19. Essential command reference

| Category              | Commands                                                            |
| --------------------- | ------------------------------------------------------------------- |
| Disk discovery        | \`lsblk\`, \`blkid\`, \`fdisk -l\`                                        |
| Partitioning          | \`fdisk\`, \`parted\`, \`partprobe\`                                      |
| Filesystem creation   | \`mkfs.ext4\`, \`mkfs.xfs\`                                             |
| Filesystem inspection | \`tune2fs\`, \`xfs_info\`, \`file -s\`                                    |
| Mounting              | \`mount\`, \`umount\`, \`findmnt\`                                        |
| Storage usage         | \`df\`, \`du\`, \`ncdu\`                                                  |
| LVM                   | \`pvs\`, \`vgs\`, \`lvs\`, \`pvcreate\`, \`vgcreate\`, \`lvcreate\`, \`lvextend\` |
| RAID                  | \`mdadm\`, \`/proc/mdstat\`                                             |
| Performance           | \`iostat\`, \`iotop\`, \`vmstat\`, \`pidstat\`                              |
| Open files            | \`lsof\`, \`fuser\`                                                     |
| Filesystem repair     | \`e2fsck\`, \`xfs_repair\`                                              |
| Logs                  | \`journalctl -k\`, \`dmesg\`                                            |

## 20. Final capstone — Production-style EC2 storage architecture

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
`;

# Linux Administration Masterclass — Module 23: Storage & Swap Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Linux Storage & Swap Management** is the process of organizing, allocating, monitoring, expanding, protecting, and troubleshooting the disk space and memory-backed storage used by Linux servers.

For a DevOps or Cloud Engineer, storage management is critical because problems involving filesystems, disks, RAM, and swap can cause application crashes, database corruption, failed deployments, and complete server outages.

By the end of this module, you should be able to manage Linux disks, partitions, filesystems, mount points, LVM, swap files, swap partitions, AWS EBS volumes, and storage-related production incidents.

## Module 23 syllabus

| Section | Topic                      | Practical outcome                             |
| ------- | -------------------------- | --------------------------------------------- |
| 1       | Storage fundamentals       | Understand Linux storage architecture         |
| 2       | Disks and partitions       | Identify and manage block devices             |
| 3       | Filesystems                | Understand ext4, XFS, and filesystem behavior |
| 4       | Mount management           | Configure persistent storage safely           |
| 5       | Disk usage                 | Diagnose capacity and inode exhaustion        |
| 6       | LVM                        | Manage flexible logical storage               |
| 7       | Swap fundamentals          | Understand virtual memory and swap            |
| 8       | Swap files and partitions  | Configure and manage swap                     |
| 9       | Swappiness and tuning      | Understand memory reclaim policies            |
| 10      | Memory pressure and OOM    | Investigate memory exhaustion                 |
| 11      | Storage performance        | Measure IOPS, throughput, and latency         |
| 12      | AWS EBS                    | Manage persistent cloud storage               |
| 13      | Resizing storage           | Expand disks and filesystems safely           |
| 14      | Backup and recovery        | Protect application data                      |
| 15      | Production troubleshooting | Diagnose real-world failures                  |
| 16      | Practical labs             | Build hands-on skills                         |
| 17      | Interviews and capstone    | Demonstrate job readiness                     |

## 1. Storage fundamentals

Storage is where an operating system and its applications keep data.

Examples include:

- Linux operating-system files.
- Application code and configuration.
- Databases.
- Container images and volumes.
- Logs.
- Backups.
- User uploads.
- Temporary files.

### 1.1 Linux storage architecture

```
Applications
    |
    v
Directories and files
    |
    v
Filesystem (ext4 / XFS)
    |
    v
Block device
    |
    +-- Partition
    |
    +-- Logical volume (optional)
    |
    v
Physical or virtual storage
    |
    +-- SSD / HDD
    +-- AWS EBS
    +-- EC2 instance store
```

This diagram is conceptual: LVM is generally positioned between partitions or block devices and the filesystem.

A more precise LVM stack is:

```
Application
    |
Filesystem
    |
Logical Volume
    |
Volume Group
    |
Physical Volume
    |
Disk / Partition
```

### 1.2 Important terms

| Term            | Explanation                                 | Example             |
| --------------- | ------------------------------------------- | ------------------- |
| Disk            | Physical or virtual block device            | `/dev/nvme1n1`      |
| Partition       | Region of a disk                            | `/dev/nvme1n1p1`    |
| Filesystem      | Organizes stored files and directories      | ext4, XFS           |
| Mount point     | Directory exposing a mounted filesystem     | `/data`             |
| Physical volume | Storage initialized for LVM                 | `/dev/nvme1n1`      |
| Volume group    | Pool of LVM storage capacity                | `vgdata`            |
| Logical volume  | Virtual block device allocated from a VG    | `/dev/vgdata/lvapp` |
| Swap            | Disk-backed space for eligible memory pages | `/swapfile`         |

### 1.3 Why storage matters in production

Imagine a Django application deployed on EC2.

The server uses:

```
/               Linux operating system
/opt/app        Application code
/var/log        Application and system logs
/var/lib/docker Docker data
/data           User uploads or database files
```

If `/var/lib/docker` fills the root filesystem, the application may become unavailable even if its code is working correctly.

This is why understanding storage layout is a reliability requirement, not just a Linux administration skill.

## 2. Identifying disks and partitions

### 2.1 List block devices

```
lsblk
```

Illustrative output:

```
NAME         SIZE TYPE MOUNTPOINTS
nvme0n1       30G disk
├─nvme0n1p1   29G part /
└─nvme0n1p15 100M part /boot/efi
nvme1n1       50G disk
```

Interpretation:

- `nvme0n1` is a disk.
- `nvme0n1p1` is a partition.
- `/` is the root filesystem mount point.
- `nvme1n1` is another disk that may be available for data storage.

The example does not indicate whether the second disk contains valuable data. **Never assume an unmounted disk is empty.**

### 2.2 Display filesystems and UUIDs

```
lsblk -f
```

Display additional fields:

```
lsblk -o NAME,SIZE,FSTYPE,UUID,MOUNTPOINTS
```

### 2.3 Inspect partition tables

```
sudo fdisk -l
```

For a particular disk:

```
sudo fdisk -l /dev/nvme1n1
```

### 2.4 MBR vs GPT

| Feature                 | MBR                                        | GPT                                        |
| ----------------------- | ------------------------------------------ | ------------------------------------------ |
| Type                    | Legacy partition table                     | Modern partition table                     |
| Large disk support      | Constrained by traditional MBR limitations | Supports much larger disks                 |
| Primary partition count | Four traditional primary entries           | Commonly many entries                      |
| UEFI integration        | Not the typical UEFI layout                | Common with UEFI                           |
| Production preference   | Legacy compatibility                       | Generally preferred for modern deployments |

Partitioning is not always necessary for an additional data volume. Linux can format a whole block device when that layout is deliberately chosen.

### 2.5 Important safety rules

Before modifying a disk:

1. Identify the correct device using `lsblk`.
2. Determine whether it has partitions, filesystems, or LVM metadata.
3. Check whether it is mounted or used by another component.
4. Confirm whether it contains important data.
5. Create a verified backup or snapshot when appropriate.

Commands such as `mkfs`, `wipefs`, and partition-table modification tools can destroy access to existing data.

## 3. Linux filesystems

A filesystem organizes how data and metadata are represented on a storage device.

### 3.1 Common filesystem types

| Filesystem | Common usage                        | Important characteristic                              |
| ---------- | ----------------------------------- | ----------------------------------------------------- |
| ext4       | General-purpose Linux storage       | Mature, supports online expansion                     |
| XFS        | Large filesystems, enterprise Linux | Supports online expansion; shrinking is not supported |
| Btrfs      | Advanced filesystem features        | Copy-on-write, checksums, snapshots                   |
| tmpfs      | Temporary memory-backed storage     | Uses RAM and may use swap                             |
| OverlayFS  | Container storage                   | Combines filesystem layers                            |
| NFS        | Network file sharing                | Depends on a remote server                            |
| EFS        | AWS shared filesystem               | Managed network filesystem                            |

### 3.2 ext4 vs XFS

| Feature                  | ext4                                          | XFS                                 |
| ------------------------ | --------------------------------------------- | ----------------------------------- |
| General-purpose use      | Excellent                                     | Excellent                           |
| Online filesystem growth | Supported                                     | Supported                           |
| Filesystem shrinking     | Supported offline with appropriate procedures | Not supported                       |
| Journaling               | Yes                                           | Yes                                 |
| Linux server usage       | Common on Ubuntu                              | Common on RHEL-family distributions |

Choose according to workload, operating-system support, management requirements, and recovery procedures.

### 3.3 Inspect the root filesystem

```
findmnt /
```

```
df -Th /
```

Example:

```
Filesystem       Type Size Used Avail Use% Mounted on
/dev/nvme0n1p1   ext4  30G  12G   18G  40% /
```

### 3.4 What happens when an application writes a file?

Consider:

```
echo "Hello DevOps" > hello.txt
```

The simplified process is:

```
Shell opens file
       |
       v
Linux VFS
       |
       v
Filesystem implementation
       |
       v
Page cache and writeback
       |
       v
Block I/O subsystem
       |
       v
Storage device
```

A successful `write()` does not necessarily guarantee that all data has reached durable storage.

Databases and other stateful applications use appropriate synchronization and transactional mechanisms for durability.

## 4. Mount management

A filesystem must normally be mounted into the Linux directory tree to be accessed through its files.

### 4.1 What is a mount point?

Suppose a data volume contains an ext4 filesystem.

You mount it at:

```
/data
```

Files on the volume become accessible under `/data`.

### 4.2 Inspect mounted filesystems

```
findmnt
```

```
mount
```

```
df -h
```

### 4.3 Mount an existing filesystem

Only after confirming the block device is the intended one and contains a valid filesystem:

```
sudo mkdir -p /data
sudo mount /dev/nvme1n1 /data
```

This example assumes the entire device contains a filesystem rather than a partition table.

Verify:

```
findmnt /data
```

### 4.4 Unmount

```
sudo umount /data
```

If the filesystem is busy, inspect which processes are using it:

```
sudo fuser -vm /data
```

Do not forcibly unmount active application data without understanding the consequences.

### 4.5 Persistent mounting with `/etc/fstab`

An ordinary manual mount generally does not establish a persistent mount configuration.

Inspect:

```
cat /etc/fstab
```

Find the filesystem UUID:

```
sudo blkid
```

An example entry:

```
UUID=YOUR_REAL_UUID /data ext4 defaults,nofail 0 2
```

Replace the placeholder with the UUID from the actual filesystem.

### 4.6 Why use `nofail`?

If the disk is an optional data volume and is missing at boot, `nofail` can prevent the mount failure from blocking the intended boot target.

But `nofail`** does not mean application data is safe**.

A database should not continue writing to an empty directory if its required storage volume fails to mount.

### 4.7 Validate fstab

```
sudo findmnt --verify
```

After suitable review:

```
sudo systemctl daemon-reload
```

For an appropriate lab:

```
sudo mount -a
```

`mount -a` is useful for testing mount declarations, but it is not a complete simulation of systemd boot-time dependency behavior.

## 5. Disk usage and inode management

Storage can fail in two fundamentally different ways:

1. There is no available space for file data.
2. There are no available inodes for creating more filesystem objects.

### 5.1 Check filesystem capacity

```
df -h
```

Inspect the root filesystem:

```
df -h /
```

### 5.2 Check inode usage

```
df -i
```

Example:

```
Filesystem      Inodes   IUsed   IFree IUse% Mounted on
/dev/nvme0n1p1  500000  499000    1000   99% /
```

Even if the filesystem has substantial free capacity, creating new files may fail because inodes are exhausted.

For ext4, inode availability is generally determined when the filesystem is created. XFS manages inodes differently and allocates them dynamically within filesystem constraints.

### 5.3 Find large directories

```
sudo du -x -h --max-depth=1 /var | sort -h
```

Find large regular files:

```
sudo find /var -xdev -type f -size +500M -print
```

### 5.4 Why `df` and `du` can disagree

Example:

```
df: 28 GB used
du: 19 GB found
```

Possible causes include:

- Deleted but still open files.
- Filesystem metadata.
- Files hidden beneath mount points.
- Differences in traversal and permissions.

Check deleted open files:

```
sudo lsof +L1
```

A large deleted log can continue occupying storage until the process closes its file descriptor.

### 5.5 Safe cleanup strategy

Never start by running:

```
sudo rm -rf /var/log/*
```

Instead, identify the source of growth, apply an appropriate log-retention policy, and verify that cleanup does not destroy required operational or forensic records.

For a disposable directory, preview old files before deletion:

```
find /tmp/lab-data -type f -mtime +7 -print
```

Only after reviewing the exact results should you consider removing them.

## 6. LVM — Logical Volume Management

LVM provides an abstraction layer for allocating storage from one or more block devices.

It is useful when administrators need to manage logical storage capacity separately from physical disk layouts.

### 6.1 LVM architecture

```
Physical disks or partitions
       |
       v
Physical Volumes (PV)
       |
       v
Volume Group (VG)
       |
       v
Logical Volumes (LV)
       |
       v
Filesystems
       |
       v
Mount points
```

### 6.2 Important LVM commands

| Command     | Purpose                                   |
| ----------- | ----------------------------------------- |
| `pvs`       | Display physical volumes                  |
| `vgs`       | Display volume groups                     |
| `lvs`       | Display logical volumes                   |
| `pvdisplay` | Detailed PV information                   |
| `vgdisplay` | Detailed VG information                   |
| `lvdisplay` | Detailed LV information                   |
| `pvcreate`  | Initialize LVM metadata on a block device |
| `vgcreate`  | Create a volume group                     |
| `lvcreate`  | Create a logical volume                   |
| `lvextend`  | Extend a logical volume                   |
| `lvreduce`  | Reduce a logical volume                   |
| `vgextend`  | Add storage to a VG                       |

`pvcreate` and `lvreduce` are potentially destructive. Do not use them on existing production storage without a verified layout and recovery procedure.

### 6.3 Inspect LVM

```
sudo pvs
sudo vgs
sudo lvs
```

Inspect device relationships:

```
lsblk
```

### 6.4 Example LVM lab

Use only an empty disposable lab disk, assumed here to be `/dev/nvme1n1`.

First verify it:

```
lsblk -f
sudo wipefs -n /dev/nvme1n1
```

`wipefs -n` previews recognized signatures without erasing them.

If the device is confirmed to be empty, unused, and designated for the lab, the typical commands are:

```
sudo pvcreate /dev/nvme1n1
sudo vgcreate vg_lab /dev/nvme1n1
sudo lvcreate -L 5G -n lv_data vg_lab
```

Create an ext4 filesystem on the new LV:

```
sudo mkfs.ext4 /dev/vg_lab/lv_data
```

Mount:

```
sudo mkdir -p /mnt/lvm-lab
sudo mount /dev/vg_lab/lv_data /mnt/lvm-lab
```

Verify:

```
df -h /mnt/lvm-lab
sudo lvs
```

These are creation commands, not commands to run against an existing volume containing data.

### 6.5 Extend an LVM filesystem

If the volume group has sufficient free extents and the LV contains a supported filesystem, a common operation is:

```
sudo lvextend -r -L +2G /dev/vg_lab/lv_data
```

The `-r` option asks LVM tooling to resize the filesystem as part of the LV operation using supported filesystem tools.

Verify:

```
sudo lvs
df -h /mnt/lvm-lab
```

### 6.6 LVM snapshots

LVM supports snapshot capabilities, but snapshot behavior depends on whether you are using traditional LVM snapshots or thin provisioning.

An LVM snapshot is not automatically a durable off-host backup.

Snapshots can consume capacity, and some snapshot designs can fail or become unusable when their allocated space is exhausted.

For application-consistent backups, coordinate with the application or database and verify recovery.

## 7. What is swap memory?

**Swap is disk-backed space that Linux can use to store eligible memory pages that do not need to remain resident in physical RAM.**

Swap is part of Linux virtual memory management.

It does not increase physical RAM or provide RAM-equivalent performance.

### 7.1 RAM vs swap

| Feature         | RAM                     | Swap                                                      |
| --------------- | ----------------------- | --------------------------------------------------------- |
| Medium          | Physical memory         | Disk-backed storage                                       |
| Typical latency | Very low                | Much higher                                               |
| Main purpose    | Active process memory   | Backing for reclaimable anonymous memory                  |
| Capacity        | Installed/allocated RAM | Configured swap space                                     |
| Performance     | High                    | Storage-dependent                                         |
| Volatility      | Volatile                | Contents may persist on disk until overwritten or cleared |

### 7.2 Why does Linux use swap?

Suppose your EC2 instance has 4 GiB RAM.

Applications, kernel memory, and filesystem cache compete for available memory.

If the kernel needs to reclaim memory, it can reclaim suitable file-backed pages or move eligible anonymous pages to swap, depending on memory pressure and reclaim policy.

This can preserve RAM for actively used data.

### 7.3 Simple memory example

```
EC2 instance: 4 GiB RAM

Active application pages:  2.5 GiB
Other memory and cache:    1.5 GiB

Additional memory demand appears
             |
             v
Kernel attempts memory reclaim
             |
       +-----+------+
       |            |
   Reclaim cache   Swap eligible pages
       |            |
       +-----+------+
             |
       Memory availability
```

The kernel does not simply fill RAM to 100% and then begin swapping. Its decisions depend on workload behavior, pressure, and tuning.

### 7.4 Important distinction: Swap is not cache

Linux's page cache and swap serve different purposes.

**Page cache** stores file-backed data to reduce repeated storage reads.

**Swap** provides backing storage for eligible anonymous memory pages.

The kernel can reclaim clean file cache without writing it to swap because the original file remains its backing store.

## 8. Check existing swap

### 8.1 `free`

```
free -h
```

Illustrative output:

```
               total    used    free   shared  buff/cache  available
Mem:           3.8Gi    2.5Gi   250Mi  100Mi     1.0Gi       900Mi
Swap:          2.0Gi    128Mi   1.9Gi
```

### 8.2 `swapon`

```
swapon --show
```

Example:

```
NAME        TYPE SIZE USED PRIO
/swapfile   file   2G 128M   -2
```

### 8.3 `/proc/swaps`

```
cat /proc/swaps
```

This exposes currently configured swap areas.

### 8.4 Swap utilization vs swap activity

The fact that swap is in use does not automatically mean the server is suffering.

For example:

```
Swap used:       800 MiB
Swap-in rate:    0
Swap-out rate:   0
Application:     Healthy
```

Some inactive pages may remain swapped out without causing ongoing performance problems.

A more concerning pattern:

```
Swap used:          Increasing
Swap-in activity:   High
Swap-out activity:  High
Application latency: Increasing
```

This can indicate memory pressure and expensive paging.

## 9. Creating a swap file

A swap file is often simpler to manage than a dedicated swap partition, especially on existing virtual machines.

The following example creates a **2 GiB swap file** on a disposable Linux server.

First check:

```
free -h
df -h /
swapon --show
```

Confirm that the filesystem has sufficient available space and that additional swap is appropriate.

### Step 1 — Choose a safe creation method

On a filesystem that supports it, a typical command is:

```
sudo fallocate -l 2G /swapfile
```

However, swap files have filesystem-specific restrictions.

Files with unsupported holes, copy-on-write behavior, or extent layouts may fail to activate. On Btrfs and some other configurations, special creation procedures are needed.

For a conventional ext4/XFS lab filesystem, using `dd` to write the swap file is a broadly compatible alternative:

```
sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress
```

Use **one creation method**, not both.

The `dd` command writes approximately 2 GiB of data and can consume disk capacity. Ensure the destination path is correct and unused before executing it.

### Step 2 — Restrict permissions

```
sudo chmod 600 /swapfile
```

Verify:

```
ls -lh /swapfile
```

Expected permission pattern:

```
-rw-------
```

Swap can contain sensitive memory contents, so file permissions and storage encryption matter.

### Step 3 — Create swap metadata

```
sudo mkswap /swapfile
```

### Step 4 — Activate swap

```
sudo swapon /swapfile
```

### Step 5 — Verify

```
swapon --show
free -h
```

### Step 6 — Configure persistence

Back up `/etc/fstab`:

```
sudo cp -a /etc/fstab /etc/fstab.bak
```

Edit:

```
sudo nano /etc/fstab
```

Add exactly one entry:

```
/swapfile none swap sw 0 0
```

Ensure the entry does not already exist.

Verify the configured swap entry:

```
grep -nF '/swapfile' /etc/fstab
```

After an appropriate maintenance and reboot test, confirm the swap file activates automatically.

### Important production note

Creating a swap file may improve resilience for certain memory pressure scenarios, but it can also introduce severe storage latency when heavily used.

A production application that repeatedly swaps should generally be investigated for memory demand, capacity, or workload-design problems.

## 10. Swap partition management

Linux can also use a dedicated block partition as swap.

### 10.1 Swap partition vs swap file

| Feature                | Swap file                         | Swap partition                |
| ---------------------- | --------------------------------- | ----------------------------- |
| Creation               | File on a supported filesystem    | Dedicated partition           |
| Resizing               | Often easier                      | May require repartitioning    |
| Typical cloud VM usage | Convenient                        | Less flexible                 |
| Performance            | Depends on filesystem and storage | Depends on underlying storage |
| Operational complexity | Relatively low                    | Usually higher                |

There is no universal performance advantage to using a swap partition instead of a properly configured swap file on equivalent storage.

### 10.2 Configure an existing dedicated swap partition

On a disposable test VM, suppose `/dev/nvme1n1p2` is a new, verified, unused partition reserved for swap.

Initialize it:

```
sudo mkswap /dev/nvme1n1p2
```

Activate:

```
sudo swapon /dev/nvme1n1p2
```

Check:

```
swapon --show
```

Obtain UUID:

```
sudo blkid /dev/nvme1n1p2
```

Example `/etc/fstab` entry:

```
UUID=YOUR_SWAP_UUID none swap sw 0 0
```

**Warning:** `mkswap` overwrites swap-area metadata on the specified device. Never run it on a root partition, database volume, or unverified block device.

### 10.3 Disable swap safely

To deactivate a specific swap file:

```
sudo swapoff /swapfile
```

This requires enough available memory or other suitable backing to accommodate pages that must be moved out of the swap area.

If memory is insufficient, `swapoff` may fail or contribute to serious memory pressure.

Before disabling:

```
free -h
swapon --show
```

Do not run `swapoff -a` blindly on a memory-constrained production server.

### 10.4 Remove an unused lab swap file

After confirming it is no longer needed:

```
sudo swapoff /swapfile
```

Remove the corresponding `/etc/fstab` entry.

Then, and only then:

```
sudo rm -- /swapfile
```

Verify that the file was removed and no active swap entry refers to it.

## 11. Swap priority and multiple swap devices

Linux supports more than one swap area.

For example:

```
/swapfile1   2 GiB
/swapfile2   4 GiB
```

### 11.1 Inspect priorities

```
swapon --show
```

Example:

```
NAME        TYPE SIZE USED PRIO
/swapfile1  file   2G 100M   10
/swapfile2  file   4G   0B    5
```

Higher-priority swap areas are preferred over lower-priority areas.

Same-priority swap areas may be used in parallel according to kernel behavior.

### 11.2 Configure priority

Example fstab entry:

```
/swapfile none swap sw,pri=10 0 0
```

Swap priorities can be useful if different swap devices have different performance characteristics.

However, they do not turn slow storage into RAM or solve a persistent memory-capacity problem.

### 11.3 Swap on different storage types

| Storage                  | Considerations                                               |
| ------------------------ | ------------------------------------------------------------ |
| Local SSD                | Low latency but may be ephemeral                             |
| EBS volume               | Durable block storage, with provisioned performance and cost |
| Dedicated swap partition | Explicit capacity reservation                                |
| Swap file                | Easy configuration on supported filesystems                  |
| zram                     | Compressed memory-backed swap device                         |

For cloud servers, evaluate availability, performance, encryption, and cost before choosing a swap backend.

## 12. Swappiness and memory tuning

`vm.swappiness` controls aspects of the kernel's preference for reclaiming anonymous memory through swapping relative to reclaiming file-backed pages.

### 12.1 Check swappiness

```
sysctl vm.swappiness
```

Example:

```
vm.swappiness = 60
```

The default varies by distribution and kernel configuration.

### 12.2 Change temporarily

In a disposable lab:

```
sudo sysctl -w vm.swappiness=20
```

Verify:

```
sysctl vm.swappiness
```

### 12.3 Persist the setting

Create:

```
sudo nano /etc/sysctl.d/90-swap-tuning.conf
```

Content:

```
vm.swappiness = 20
```

Apply the specific file:

```
sudo sysctl -p /etc/sysctl.d/90-swap-tuning.conf
```

### 12.4 What should swappiness be?

There is no universally optimal value.

| Setting | General consideration                                                     |
| ------- | ------------------------------------------------------------------------- |
| Lower   | Tends to favor reclaiming file-backed pages over swapping anonymous pages |
| Higher  | Tends to make swapping anonymous pages relatively more attractive         |
| Default | Usually a reasonable starting point                                       |

Modern Linux kernels support swappiness values up to 200, and values above 100 can make sense for swap backends with favorable relative I/O characteristics.

Swappiness is **not** a simple percentage threshold at which Linux starts swapping.

### 12.5 Why blindly setting swappiness to zero is risky

An extremely low value can reduce some swap activity but may also cause aggressive page-cache reclaim or contribute to allocation pressure for certain workloads.

It does not guarantee that swapping will never occur.

Use workload measurements instead of tuning based only on conventional recommendations.

## 13. Memory pressure, swapping, and the OOM killer

When memory demand rises, Linux attempts to reclaim memory.

A simplified sequence is:

```
Application requests memory
             |
             v
Available RAM sufficient?
       /             \
     Yes              No
      |                |
 Allocate         Memory reclaim
                       |
               +-------+-------+
               |               |
          Reclaim cache    Swap eligible pages
               |               |
               +-------+-------+
                       |
                 Enough memory?
                   /       \
                 Yes        No
                  |          |
               Continue   Allocation failure /
                          possible OOM action
```

The actual Linux memory management system is considerably more complex, involving memory zones, allocation contexts, cgroups, reclaim algorithms, and kernel policies.

### 13.1 Monitor swapping

```
vmstat 1 5
```

Important fields:

| Field   | Meaning                                |
| ------- | -------------------------------------- |
| `si`    | Swap-in rate                           |
| `so`    | Swap-out rate                          |
| `free`  | Free memory                            |
| `buff`  | Buffer memory                          |
| `cache` | Cache memory                           |
| `r`     | Runnable tasks                         |
| `b`     | Tasks blocked in uninterruptible sleep |
| `wa`    | I/O wait accounting                    |

On common Linux `vmstat` implementations, `si` and `so` are displayed in KiB/s by default, but check the tool's units and options.

### 13.2 Pressure Stall Information

On supported kernels:

```
cat /proc/pressure/memory
```

Example:

```
some avg10=3.50 avg60=1.20 avg300=0.40 total=12345678
full avg10=0.20 avg60=0.05 avg300=0.01 total=123456
```

PSI reports the percentage of time tasks experienced resource stalls over the specified periods and cumulative stall information.

It is particularly useful when utilization percentages do not explain poor performance.

### 13.3 Investigate OOM events

```
sudo journalctl -k -b |
grep -Ei 'out of memory|oom|killed process'
```

Also check service memory restrictions:

```
systemctl show myapp.service \
  -p MemoryCurrent \
  -p MemoryMax
```

### 13.4 Host OOM vs container OOM

These are different failure conditions.

| Host OOM                              | Container/cgroup OOM                                    |
| ------------------------------------- | ------------------------------------------------------- |
| Memory exhaustion at host-level scope | Memory limit exceeded within a cgroup                   |
| May affect unrelated host services    | May terminate processes inside the constrained workload |
| Requires host-wide investigation      | Requires cgroup and container-level investigation       |

A Docker container limited to 512 MiB may encounter a cgroup OOM even when the EC2 host has several GiB of free RAM.

### 13.5 Docker swap controls

Docker supports memory and swap-related options such as:

```
docker run \
  --memory=512m \
  --memory-swap=1g \
  alpine:latest \
  sh -c 'echo Container started'
```

In this configuration, Docker commonly interprets `--memory-swap=1g` as a combined memory-plus-swap allowance, with the precise behavior depending on the cgroup mode, host swap availability, and runtime support.

Do not assume the container has an additional 1 GiB of swap on top of 512 MiB RAM.

### 13.6 Kubernetes swap considerations

Kubernetes has version- and configuration-dependent support for Linux node swap behavior.

Do not assume that enabling host swap is always supported or appropriate on Kubernetes worker nodes.

Validate the Kubernetes version, kubelet configuration, container runtime, and node swap feature support before changing production nodes.

## 14. Storage performance monitoring

Disk capacity is only one part of storage health.

A filesystem can have plenty of free space but still perform poorly.

### 14.1 Four important storage metrics

| Metric      | Meaning                            |
| ----------- | ---------------------------------- |
| IOPS        | I/O operations per second          |
| Throughput  | Bytes transferred per second       |
| Latency     | Time needed to complete operations |
| Queue depth | Outstanding I/O operations         |

### 14.2 Install sysstat

Ubuntu:

```
sudo apt install -y sysstat
```

Amazon Linux 2023:

```
sudo dnf install -y sysstat
```

### 14.3 Monitor disk I/O

```
iostat -xz 1 5
```

Important fields:

| Field     | Meaning                                          |
| --------- | ------------------------------------------------ |
| `r/s`     | Reads per second                                 |
| `w/s`     | Writes per second                                |
| `rkB/s`   | Read throughput                                  |
| `wkB/s`   | Write throughput                                 |
| `r_await` | Average read completion latency                  |
| `w_await` | Average write completion latency                 |
| `aqu-sz`  | Average outstanding I/O queue                    |
| `%util`   | Percentage of sampling time with I/O in progress |

Metric availability and field names can differ between `sysstat` versions.

### 14.4 Inspect I/O-heavy processes

```
pidstat -d 1 5
```

Where available:

```
sudo iotop
```

### 14.5 Important distinction

A high `%util` reading is not sufficient by itself to prove that modern NVMe or parallel SSD storage is saturated.

Examine latency, queueing, throughput, workload patterns, and underlying cloud volume limits.

### 14.6 Real-world example

A PostgreSQL server has:

```
CPU usage:           30%
Memory available:    2 GiB
Filesystem usage:    48%
Disk read latency:   95 ms
Query latency:       1.5 seconds
```

This suggests a storage-related bottleneck may be worth investigating.

Possible causes include inefficient queries, missing indexes, insufficient cache, provisioned storage limits, or excessive I/O contention.

Do not immediately increase the EBS volume size; capacity expansion and performance provisioning are different decisions.

## 15. AWS storage architecture

AWS offers several storage services with different characteristics.

### 15.1 EBS vs instance store vs EFS vs S3

| Service            | Type                      | Typical use                              |
| ------------------ | ------------------------- | ---------------------------------------- |
| Amazon EBS         | Block storage             | EC2 root and application disks           |
| EC2 instance store | Local block storage       | Temporary high-performance data          |
| Amazon EFS         | Shared network filesystem | Shared files across compute resources    |
| Amazon S3          | Object storage            | Backups, artifacts, uploads and archives |

S3 is not a conventional block device or POSIX filesystem, even though tools can present an object bucket through filesystem-like interfaces.

### 15.2 EBS

An EBS volume can be attached to a compatible EC2 instance and exposed to Linux as a block device.

Example:

```
AWS EBS volume
       |
       v
EC2 block device
       |
       v
Filesystem
       |
       v
/data
```

### 15.3 EBS persistence

EBS storage has a lifecycle separate from EC2 compute.

Depending on attachment, root-volume deletion settings, and administrative operations, an EBS volume can survive instance stop or termination.

Never assume that a volume will or will not be deleted without checking the relevant lifecycle settings.

### 15.4 Instance store

Instance store provides local storage on supported EC2 instance types.

It can offer strong performance characteristics, but the data is ephemeral under relevant instance lifecycle events.

It should not be the only copy of important application data.

### 15.5 EBS volume types

Common EBS categories include:

| Type | Characteristic                                                                          | Common use                            |
| ---- | --------------------------------------------------------------------------------------- | ------------------------------------- |
| gp3  | General-purpose SSD with independently configurable performance within supported limits | General application storage           |
| gp2  | Older general-purpose SSD model                                                         | Existing deployments                  |
| io2  | Provisioned IOPS SSD                                                                    | Demanding database workloads          |
| st1  | Throughput-optimized HDD                                                                | Large sequential workloads            |
| sc1  | Cold HDD                                                                                | Infrequently accessed sequential data |

Availability, supported boot usage, provisioned performance, and pricing depend on volume type and AWS configuration.

### 15.6 EBS monitoring

Correlate Linux metrics with AWS measurements.

Examples:

```
Linux:
iostat
df
lsblk
journalctl

AWS:
EBS performance metrics
EC2 EBS bandwidth limits
CloudWatch alarms
Volume configuration
```

### 15.7 Swap on EBS

Swap files backed by EBS consume storage capacity and generate I/O.

For memory-intensive workloads, this can result in:

- Higher application latency.
- Additional EBS activity.
- Increased storage provisioning requirements.
- Additional operational cost.
- Performance interference with application I/O if sharing a volume.

Do not use swap as a substitute for sufficient RAM when an application continuously requires more memory than the instance provides.

## 16. Expanding an AWS EBS volume

One of the most common Cloud Engineer tasks is expanding a Linux filesystem after increasing the size of an EBS volume.

**Important:** Increasing the EBS volume size in AWS does not automatically guarantee that the partition and filesystem inside Linux will grow.

### 16.1 Understand the layers

Suppose an instance has a 20 GiB EBS root volume.

You expand the EBS volume to 40 GiB.

Initially:

```
AWS EBS volume:      40 GiB
Linux partition:     20 GiB
Linux filesystem:    20 GiB
```

The application can continue seeing only about 20 GiB until the appropriate guest-side layers are expanded.

### 16.2 Identify the layout

```
lsblk
```

```
lsblk -f
```

```
findmnt -no SOURCE,FSTYPE /
```

```
df -h /
```

You need to determine whether the root filesystem resides directly on a block device, on a partition, or on an LVM logical volume.

### 16.3 Before expanding

Verify:

- The correct EBS volume and EC2 instance.
- The updated AWS volume size.
- The current partition and filesystem layout.
- Whether LVM is in use.
- A recent usable backup or snapshot.
- Sufficient permissions and a recovery path.

### 16.4 Example: Non-LVM partition

Assume your disposable test instance has:

```
/dev/nvme0n1       40G  disk
└─/dev/nvme0n1p1   20G  part /
```

If the partition layout supports online expansion and the `growpart` utility is installed, expand partition 1:

```
sudo growpart /dev/nvme0n1 1
```

Note the syntax: the disk path and partition number are separate arguments.

### 16.5 Expand ext4

For a mounted ext4 filesystem:

```
sudo resize2fs /dev/nvme0n1p1
```

### 16.6 Expand XFS

For an XFS filesystem mounted at `/`:

```
sudo xfs_growfs /
```

XFS growth operates on the mounted filesystem.

### 16.7 Verify

```
lsblk
df -h /
```

You should now see the increased filesystem capacity if every required layer has been expanded successfully.

### 16.8 What if the filesystem uses LVM?

The process includes additional steps.

A typical LVM-backed expansion may require:

```
EBS volume expansion
        |
        v
Partition expansion (if applicable)
        |
        v
Physical volume resize
        |
        v
Logical volume resize
        |
        v
Filesystem expansion
```

Example commands, only after identifying the correct actual devices:

```
sudo pvresize /dev/EXISTING_PV
```

```
sudo lvextend -r -l +100%FREE /dev/VG_NAME/LV_NAME
```

`+100%FREE` allocates all currently free extents in the relevant volume group. This may not be desirable when several logical volumes need to share the capacity.

**Production principle:** Identify the entire storage stack before expanding anything. Never assume all EC2 instances use the same root partition, filesystem, or LVM layout.

## 17. Backup, snapshots, and recovery

Storage management is incomplete without reliable recovery.

### 17.1 Backup vs snapshot

| Mechanism       | Purpose                                                       |
| --------------- | ------------------------------------------------------------- |
| File backup     | Capture selected files and directories                        |
| Database backup | Capture database data using an appropriate consistency method |
| EBS snapshot    | Point-in-time block-level snapshot of an EBS volume           |
| LVM snapshot    | Snapshot of logical volume data/state                         |
| Replication     | Maintain copies or synchronized data                          |
| Restore test    | Confirm that recovery actually works                          |

### 17.2 Consistency matters

Suppose a PostgreSQL database is writing data while an EBS snapshot begins.

A block-level snapshot does not automatically provide the same guarantees as an application-aware database backup.

Possible consistency levels include:

- Crash-consistent.
- Filesystem-consistent.
- Application-consistent.

The actual consistency depends on the backup method and coordination with applications.

### 17.3 Recovery objectives

Two important concepts:

**RPO (Recovery Point Objective):** Maximum acceptable data loss measured in time.

**RTO (Recovery Time Objective):** Target time to restore service after an incident.

Example:

```
RPO = 15 minutes
RTO = 1 hour
```

This means the architecture aims to limit data loss to 15 minutes and restore service within one hour.

These are design targets, not automatic guarantees.

### 17.4 Restore testing

A good backup procedure includes:

```
Create backup
     |
Verify backup completed
     |
Store and protect it
     |
Restore into isolated environment
     |
Validate recovered data
     |
Record recovery result
```

Backups that have never been restored should not be assumed to be recoverable.

## 18. Production troubleshooting scenarios

### Scenario 1 — Disk shows 100% usage

**Symptoms:**

```
No space left on device
```

Start with:

```
df -h
df -i
```

Find large directories:

```
sudo du -x -h --max-depth=1 /var | sort -h
```

Check deleted open files:

```
sudo lsof +L1
```

Possible root causes:

- Application log growth.
- Docker images and writable layers.
- Temporary files.
- Database files.
- Local backups.
- Deleted files still held open.

**Fix:** Recover space through an application-aware, verified cleanup or capacity expansion.

**Prevention:** Log rotation, retention policies, monitoring, and capacity planning.

### Scenario 2 — Disk has free space but file creation fails

Check:

```
df -i
```

The likely issue may be inode exhaustion.

Investigate directories containing extremely large numbers of files, such as caches or temporary-file storage.

**Fix:** Remove only eligible files using safe, application-specific cleanup procedures.

### Scenario 3 — Swap usage is high

Check:

```
free -h
swapon --show
vmstat 1 5
```

Investigate:

- Whether swap activity is sustained.
- Which processes consume memory.
- Memory pressure metrics.
- Application latency.
- Recent workload changes.

High swap occupancy without active paging is not necessarily an incident.

### Scenario 4 — Python application terminated unexpectedly

Check for OOM:

```
sudo journalctl -k -b |
grep -Ei 'oom|out of memory|killed process'
```

Then:

```
free -h
```

Inspect the relevant service or container memory limits.

Possible root cause: the workload exceeds its memory allocation.

**Fix:** Identify whether it requires a code change, reduced concurrency, or greater memory capacity.

### Scenario 5 — EBS volume expansion not visible

Symptoms:

```
AWS EBS:      100 GiB
Linux df:      50 GiB
```

Inspect:

```
lsblk
df -Th
```

Possible causes:

- Partition not expanded.
- LVM PV not resized.
- Logical volume not expanded.
- Filesystem not grown.
- Wrong attached volume modified.

**Fix:** Expand the missing layer using supported tools.

### Scenario 6 — Slow database despite low CPU usage

Check:

```
iostat -xz 1 5
```

```
pidstat -d 1 5
```

Possible causes:

- High disk I/O latency.
- Storage IOPS/throughput limitations.
- Database queries performing excessive I/O.
- Background jobs competing for storage.

**Fix:** Correlate storage behavior with query execution and provisioned cloud performance.

### Scenario 7 — Missing EBS volume after reboot

Inspect:

```
lsblk -f
findmnt
```

Review:

```
cat /etc/fstab
```

Check whether the volume is attached and whether the expected filesystem is available.

For NVMe-backed EC2 instances, Linux device names can change. Prefer validated filesystem UUIDs when appropriate.

### Scenario 8 — A missing mount causes database corruption risk

Suppose an application expects its database at:

```
/data/postgres
```

But `/data` does not mount.

If the application begins writing to the underlying root filesystem directory, data may be placed on the wrong volume.

**Prevention:** Make the database service depend on the required mount, validate the mount during startup, and fail closed if critical storage is unavailable.

A useful systemd directive is:

```
[Unit]
RequiresMountsFor=/data/postgres
```

This helps establish required mount dependencies, but the application should still validate that the expected data and filesystem are present.

## 19. Hands-on storage and swap labs

These labs are designed for a disposable Ubuntu or Amazon Linux 2023 VM. Never practice filesystem creation, repartitioning, or destructive repairs on a production root volume.

### Lab 1 — Linux storage discovery

- Inspect disks with lsblk
- Identify partitions and filesystems
- Inspect filesystem UUIDs
- Explain disks, partitions and mount points
- Document the root storage layout

### Lab 2 — Filesystem management

- Create a disposable virtual disk or loop device
- Create a test ext4 filesystem
- Mount it at a test directory
- Write and read test files
- Unmount and clean up safely

### Lab 3 — Persistent mounts

- Inspect /etc/fstab
- Identify the correct filesystem UUID
- Create a test persistent mount entry
- Validate the entry with findmnt
- Test mount behavior and restore original settings

### Lab 4 — Disk capacity

- Inspect filesystem capacity using df
- Inspect inode usage
- Identify large files and directories
- Investigate deleted-open-file behavior
- Design a safe cleanup policy

### Lab 5 — LVM

- Inspect PV, VG and LV information
- Create a disposable physical volume
- Create a volume group and logical volume
- Create and mount a filesystem
- Extend the LV and verify capacity

### Lab 6 — Swap fundamentals

- Inspect RAM and swap using free
- Inspect /proc/swaps
- Explain page cache vs swap
- Inspect swap-in and swap-out with vmstat
- Compare swap occupancy with memory pressure

### Lab 7 — Swap configuration

- Create a disposable swap file
- Set secure permissions
- Initialize and activate swap
- Configure and validate persistent activation
- Deactivate and remove the lab swap file

### Lab 8 — Memory pressure

- Inspect vm.swappiness
- Read /proc/pressure/memory
- Analyze a simulated high-swap scenario
- Investigate a sample OOM event
- Document safe tuning decisions

### Lab 9 — AWS EBS

- Inspect an attached disposable EBS volume
- Identify its Linux block-device name
- Record filesystem and partition layout
- Expand a test EBS filesystem
- Verify capacity and performance after expansion

### Lab 10 — Production recovery

- Define backup RPO and RTO
- Create a disposable backup
- Verify backup integrity
- Restore data into an isolated environment
- Document recovery and incident prevention

## 20. Storage and swap interview questions

Use these questions to review the preceding chapters.

1. What is the difference between a disk and a partition?

2. What is a filesystem?

3. What is a mount point?

4. What is the difference between ext4 and XFS?

5. What does lsblk show?

6. What is the difference between df and du?

7. What are inodes?

8. What is inode exhaustion?

9. What is LVM?

10. What is the difference between PV, VG and LV?

11. What is swap memory?

12. Does swap increase physical RAM?

13. What is the difference between swap occupancy and swapping activity?

14. What is vm.swappiness?

15. What is the difference between swap file and swap partition?

16. What is swap priority?

17. What is an OOM killer?

18. Can a Docker container be OOM-killed while the host has free RAM?

19. What is the purpose of /etc/fstab?

20. Why use filesystem UUIDs in fstab?

21. What is Amazon EBS?

22. What happens when an EBS volume is enlarged?

23. Can XFS be shrunk?

24. What is the difference between IOPS and throughput?

25. What is the difference between a snapshot and a backup?

26. Why should swap be used carefully on EC2?

27. How would you investigate No space left on device?

## 21. Essential command reference

| Category             | Commands                              |
| -------------------- | ------------------------------------- |
| Disks and partitions | `lsblk`, `fdisk -l`, `blkid`          |
| Filesystems          | `df -Th`, `findmnt`, `lsblk -f`       |
| Mount management     | `mount`, `umount`, `findmnt --verify` |
| Disk capacity        | `df -h`, `du -sh`, `find`             |
| Inodes               | `df -i`                               |
| Open deleted files   | `lsof +L1`                            |
| LVM                  | `pvs`, `vgs`, `lvs`, `lvextend`       |
| Memory               | `free -h`, `/proc/meminfo`            |
| Swap status          | `swapon --show`, `/proc/swaps`        |
| Swap creation        | `mkswap`, `swapon`                    |
| Swap removal         | `swapoff`                             |
| Swap tuning          | `sysctl vm.swappiness`                |
| Memory activity      | `vmstat`                              |
| Memory pressure      | `/proc/pressure/memory`               |
| OOM events           | `journalctl -k`                       |
| Storage performance  | `iostat -xz`, `pidstat -d`            |
| EBS partition growth | `growpart`                            |
| ext4 growth          | `resize2fs`                           |
| XFS growth           | `xfs_growfs`                          |
| LVM PV growth        | `pvresize`                            |

## 22. Final capstone — Production EC2 storage and swap architecture

### Project objective

Design and operate a Linux EC2 server with reliable application storage, monitored memory, appropriately configured swap, and a tested recovery procedure.

### Architecture

```
                      AWS EC2
                         |
              +----------+----------+
              |                     |
          Linux RAM              EBS storage
              |                     |
       Memory management      +------+------+
              |               |             |
          Page cache       Root volume    Data volume
              |               |             |
       Swap (if enabled)   Operating OS   Application data
              |                             |
       Memory monitoring             Filesystem / LVM
              |                             |
              +--------------+--------------+
                             |
                       CloudWatch
                             |
                    Alerts and dashboards
                             |
                       Backup system
                             |
                    Verified restore test
```

### Project requirements

1. Launch a disposable EC2 instance.
2. Inspect available RAM, swap, disks, and filesystems.
3. Attach a separate test EBS data volume.
4. Create a filesystem or LVM layout on the confirmed empty test volume.
5. Mount it at `/data`.
6. Configure persistent mounting and validate the configuration.
7. Create a small swap file if appropriate for the test workload.
8. Monitor swap activity using `vmstat`.
9. Monitor memory pressure using PSI.
10. Inspect disk I/O using `iostat`.
11. Expand the test EBS volume.
12. Extend the required Linux storage layers.
13. Create a backup or snapshot using an appropriate consistency method.
14. Restore a sample file or application dataset.
15. Configure monitoring for filesystem capacity, memory pressure, and storage errors.

### Production readiness criteria

A successful implementation should demonstrate that you can safely identify storage devices, distinguish filesystem capacity from I/O performance, manage swap without causing memory exhaustion, expand EBS volumes correctly, diagnose storage-related application failures, and recover data from a verified backup.

**Key engineering principle:** Storage reliability is not just about having enough disk space, and memory reliability is not just about having enough swap. Both require understanding workload behavior, capacity, performance, isolation, observability, and recoverability.

**Next module: Module 24 — Linux Troubleshooting & Incident Response** — combining Linux networking, processes, memory, storage, kernel, logs, services, and security knowledge to investigate complex production incidents.

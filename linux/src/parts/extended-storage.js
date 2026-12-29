import { course, step, part, quiz } from './operations.js';
import { createShell } from '../shell/engine.js';
import { DISK_FIXTURES, RAW_DISK_FIXTURES } from '../lessons/_disk-management.js';
import { FS_RAW, FS_READY, FS_DIRTY, FS_FULL, FS_COVERED } from '../lessons/_filesystem-management.js';
import { DATA_UUID } from '../shell/filesystems.js';

// Every command below runs inside a disposable in-memory virtual machine.
// The LVM exercises use a dedicated bounded model; neither model invokes an OS shell.
const menu = keys => "printf '" + keys.join('\\n') + "\\n' | sudo fdisk /dev/sdb";
const plan = ['g','n','1','','+10G','p'];
const preview = menu([...plan,'q']);
const commit = menu([...plan,'w']);
const fsMount = 'sudo mount /dev/sdb1 /mnt/data';
const extFormat = 'sudo mkfs.ext4 -L data /dev/sdb1';
const findData = 'findmnt /mnt/data';
const dfData = 'df -hT /mnt/data';
const mkdirData = 'sudo mkdir -p /mnt/data';
const umountData = 'sudo umount /mnt/data';

const lessonPart = (label, visual, commands, key, body, example, prompt, answer, other, hint) =>
  ({label,visual,commands,key,body,example,prompt,answer,other,hint});
const scenario = (title, goal, fixture, parts, setup=[]) => ({title,goal,fixture,parts,setup});
const p = lessonPart;
const s = scenario;
const route = (a,b,c) => ['route',a,b,c];
const state = (a,b,c) => ['state',a,b,c];
const list = (a,b,c) => ['list',a,b,c];
const tree = (a,b,c) => ['tree',a,b,c];
const cmd = (text, code=0) => ({text,code});
const disk = DISK_FIXTURES;
const raw = RAW_DISK_FIXTURES;
const fsRaw = FS_RAW;
const ready = FS_READY;
const dirty = FS_DIRTY;
const full = FS_FULL;
const covered = FS_COVERED;

const diskScenarios = [
 s('Disks, partitions and filesystems','Trace the virtual system disk without changing it.',disk,[
  p('Block devices',route('Hardware','/dev/sda','Block node'),['ls -l /dev/sd*'],
   'A block device exposes storage in addressable blocks.',
   'Linux represents storage through special device nodes. A leading b in the listing marks a block device.',
   'The virtual host has a system disk and a separate spare disk.',
   'What identifies a block device?','Leading b','A trailing slash','Directories do not expose storage blocks.'),
  p('Storage layers',tree('Physical disk','Partition','Filesystem'),['lsblk -o NAME,SIZE,TYPE,MOUNTPOINT'],
   'Disk, partition and filesystem are different storage layers.',
   'A partition is a range of sectors on the disk. A filesystem makes files accessible when mounted.',
   'The root filesystem is mounted from sda2, not the whole spare disk.',
   'Which is the mounted root?','sda2','sdb','sdb is the spare device.')
 ]),
 s('Disk basics & naming','Recognize device naming and inspect the spare disk.',disk,[
  p('Linux device names',list('SATA/SCSI|sda','Virtio|vda','NVMe|nvme0n1'),['lsblk -d -o NAME,SIZE,TYPE'],
   'Naming conventions depend on the device driver.',
   'SATA and SCSI drives often start with sd. NVMe partitions use a p before the partition number.',
   'Inspect device sizes rather than assuming a name.',
   'What is the first NVMe partition?','nvme0n1p1','nvme0n11','The p separates the partition number from the device name.'),
  p('Persistent names',route('/dev/disk','by-id','Device node'),['ls -l /dev/disk/by-id'],
   'Persistent identifiers help distinguish otherwise similar disks.',
   'Kernel names can change when hardware is added or moved. The by-id directory contains descriptive device symlinks.',
   'Identify the spare device by size and persistent ID.',
   'What can change after hardware moves?','Kernel name','Drive capacity','Device enumeration can change independently of capacity.')
 ]),
 s('Read the block-device tree','Compare devices, partitions and their mount points.',disk,[
  p('Tree of devices',tree('sda · 50G','sda1 · BOOT','sda2 · root'),['lsblk -o NAME,SIZE,TYPE,MOUNTPOINT'],
   'Indented names show partitions beneath their parent disk.',
   'lsblk reads device relationships from the kernel. TYPE tells you whether an entry is a disk or partition.',
   'A 49 GiB partition contains the root filesystem in this lab.',
   'Which command lists parent and child devices?','lsblk','pwd','pwd shows only the working directory.'),
  p('Find the spare',state('All devices','Filter disk','sdb · 20G'),['lsblk -d -o NAME,SIZE,TYPE','lsblk /dev/sdb'],
   'Inspect the specific target before any partition operation.',
   'The -d option hides dependencies. A named device limits the output to that device and its descendants.',
   'Verify the 20 GiB spare does not show mounted partitions.',
   'Why inspect a target before changes?','Avoid wrong disk','Rename the host','Wrong-device edits can destroy data.')
 ]),
 s('MBR vs GPT','Inspect the root GPT and initialize only the disposable spare as GPT.',disk,[
  p('Partition tables',list('MBR|4 primary','GPT|128 typical','Choice|GPT'),['sudo fdisk -l /dev/sda'],
   'GPT uses a larger address space and more partition entries.',
   'With 512-byte sectors, conventional MBR addresses about 2 TiB. GPT is the usual modern choice.',
   'The simulated system disk already uses GPT.',
   'Which table is standard for modern large disks?','GPT','MBR','MBR has addressing and primary slot limits.'),
  p('Initialize GPT',state('Raw spare','mklabel gpt','GPT map'),['sudo parted -s /dev/sdb mklabel gpt','sudo parted /dev/sdb print'],
   'Creating a partition table replaces existing partition metadata.',
   'Use mklabel only on a verified unused virtual device. It does not format a filesystem.',
   'The spare becomes GPT while the system disk stays intact.',
   'What does mklabel create?','Partition table','ext4 filesystem','Filesystem creation is a separate operation.')
 ]),
 s('Preview and commit with fdisk','Preview a 10 GiB partition, discard it, then commit and verify.',disk,[
  p('Preview and quit',state('Raw spare','fdisk draft','Quit · no write'),[preview,'lsblk /dev/sdb'],
   'fdisk keeps a draft in memory until w commits it.',
   'The menu creates a GPT draft and a 10 GiB partition. The p key previews it and q discards the changes.',
   'The post-quit device list still shows no partition on sdb.',
   'Which key discards uncommitted edits?','q','w','w writes the partition table.'),
  p('Commit and verify',state('Reviewed draft','Write · w','sdb1 · 10G'),[commit,'lsblk /dev/sdb'],
   'Commit only after verifying the draft and target.',
   'Repeat the intended changes and choose w. The kernel then receives the new partition layout.',
   'The new sdb1 is visible after the commit.',
   'Which key persists the table?','w','p','p only prints the draft.')
 ]),
 s('Partition a disk with parted','Create aligned data partitions with explicit units on the spare.',disk,[
  p('Create a label',state('Raw disk','GPT label','Ready to slice'),['sudo parted -s /dev/sdb mklabel gpt','sudo parted /dev/sdb print'],
   'parted script commands commit their changes directly.',
   'Unlike an fdisk draft, parted edits take effect as commands succeed. Inspect the device and table between steps.',
   'The blank spare receives an empty GPT table.',
   'Do parted edits wait for a w command?','No','Yes','parted changes take effect immediately.'),
  p('Aligned slice',route('GPT map','1MiB start','10GiB half'),['sudo parted -s /dev/sdb mkpart data 1MiB 50%','sudo parted /dev/sdb align-check optimal 1'],
   'A 1 MiB starting offset is a common alignment choice.',
   'Use explicit units and check alignment. mkpart defines a sector range but does not create ext4.',
   'The example reserves approximately half of a 20 GiB disk.',
   'What is created by mkpart?','A partition','A mounted filesystem','The filesystem still needs formatting and mounting.')
 ]),
 s('partprobe & udev','Refresh the partition table on the virtual spare and inspect device nodes.',raw,[
  p('Refresh the kernel',route('On-disk map','partprobe','Kernel view'),['sudo partprobe /dev/sdb','lsblk /dev/sdb'],
   'partprobe asks the kernel to reread the partition table.',
   'A successful disk edit and the live kernel device list are different layers. A reread may fail if partitions are busy.',
   'The virtual spare has an existing raw partition.',
   'What does partprobe update?','Kernel partition view','Filesystem UUID','It does not format or identify a filesystem.'),
  p('Device nodes',route('Kernel event','udev','/dev/sdb1'),['sudo udevadm settle','ls -l /dev/sdb1'],
   'udev settles queued device events before dependent operations.',
   'Use udevadm settle when a workflow needs newly created nodes to appear. Then inspect the block device file.',
   'The target node represents the first partition of sdb.',
   'What follows a partition change?','Verify device nodes','Assume names exist','Device discovery is asynchronous.')
 ]),
 s('Identify filesystems and partitions','Read the existing root filesystem identifier and the raw partition identifier.',raw,[
  p('Filesystem identity',route('sda2','blkid','Filesystem ID'),['sudo blkid /dev/sda2','lsblk -o NAME,FSTYPE,UUID,MOUNTPOINTS /dev/sda2'],
   'A filesystem UUID names a filesystem, not its disk.',
   'TYPE and UUID describe the formatted filesystem. LABEL is a readable label and is not guaranteed unique.',
   'Root ext4 has a persistent filesystem UUID.',
   'Which field follows the filesystem?','UUID','PARTUUID','PARTUUID belongs to the partition entry.'),
  p('Raw partition',list('sdb1|Raw','PARTUUID|Present','TYPE|Absent'),['sudo blkid /dev/sdb1','lsblk -o NAME,FSTYPE,PARTUUID,MOUNTPOINTS /dev/sdb1'],
   'A raw partition can have a PARTUUID but no filesystem.',
   'Partition identifiers are created by the partition table. The filesystem UUID appears after formatting.',
   'The spare slice lacks ext4 and cannot yet be mounted as ext4.',
   'Why is TYPE absent?','Not formatted','Disk missing','The partition exists but has no filesystem.')
 ]),
 s('Prepare a newly attached disk','Identify the spare, create GPT and one aligned partition, then verify it.',disk,[
  p('Identify safely',route('Inventory','Mountpoints','Spare · sdb'),['lsblk -o NAME,SIZE,TYPE,MOUNTPOINT','sudo fdisk -l /dev/sdb'],
   'Never partition an occupied or mounted device.',
   'Check size and mount state before editing. The spare must be distinct from every protected device.',
   'Do not copy a real disk name from this simulated lesson.',
   'Which target may be initialized here?','Verified spare','Mounted root','The mounted root contains the operating system.'),
  p('Build the map',state('Raw spare','Add GPT slice','Verified node'),['sudo parted -s /dev/sdb mklabel gpt','sudo parted -s /dev/sdb mkpart data 1MiB 50%','sudo partprobe /dev/sdb','lsblk /dev/sdb','sudo blkid /dev/sdb1'],
   'Verify the resulting partition before moving to formatting.',
   'Create the table, allocate a slice, refresh the kernel and inspect its identifier. This is still not a formatted filesystem.',
   'A fresh sdb1 with PARTUUID is ready for the next module.',
   'What must happen before mounting?','Create filesystem','Reboot always','A successful partition reread normally avoids rebooting.')
 ]),
];

const growFixture = structuredClone(ready);
growFixture.blockDisks.sdb.partitions[1].fs.sizeBytes = 10 * 2 ** 30;
growFixture.blockDisks.sdc = { sectors: 20 * 2 ** 30 / 512, minor:32, table:'gpt',
 id:'cccccccc-0000-4000-8000-000000000000', partitions:{1:{
 start:2048,end:20 * 2 ** 30 / 512 - 34,type:'Linux filesystem',
 fs:{type:'xfs',label:'reports',version:'5',uuid:'cccccccc-0000-4000-8000-000000000001',blockSize:4096,sizeBytes:8 * 2 ** 30}
 }}};
const persistFixture = structuredClone(covered);
persistFixture.files['/home/alex/fstab.entry'] = [
 'UUID=' + DATA_UUID + ' /mnt/data ext4 defaults 0 2\n','alex'
];
const filesystemScenarios = [
 s('How Linux filesystems organize blocks','Inspect filesystem type and block device separately.',ready,[
  p('From disk to files',route('Block device','ext4','Directory tree'),['lsblk -f /dev/sda2'],
   'Filesystem metadata translates blocks into named files.',
   'A partition exposes addressable sectors. A filesystem adds directories, metadata, file contents and space allocation.',
   'The existing root partition uses ext4.',
   'What provides names and directories?','Filesystem','Partition map','A partition table only describes sector ranges.'),
  p('Find the mount',tree('Linux root','Device source','Mount point'),['findmnt /','df -hT /'],
   'A mount attaches a filesystem to the unified Linux tree.',
   'findmnt reports the mapping between a device and its location. df reports capacity for that filesystem.',
   'The slash mount is a filesystem on sda2.',
   'Which command maps a source to its mount?','findmnt','mkfs','mkfs creates a filesystem and can overwrite data.')
 ]),
 s('Read the Linux root directory','Explore standard locations including users and temporary data.',ready,[
  p('Tree root',tree('/','/home','/etc'),['ls /','ls -ld /home /etc /var'],
   'Filesystem paths start at a single slash root.',
   'FHS provides conventional locations. User files, system settings and changing data have different roles.',
   'Read the directory listing rather than assuming a path.',
   'Where are most system settings?','/etc','/home','The home directory contains user-specific files.'),
  p('Access boundaries',list('/root|Private','/tmp|Shared','/home|Users'),['ls -ld /tmp /root /home'],
   'Root account files and shared temporary files need different access.',
   'The root account has its own private home. Shared temporary folders often carry the sticky bit.',
   'Look at the permissions printed for /tmp and /root.',
   'Why is /tmp sticky?','Limit deletions','Make all files private','The sticky bit restricts deletion by non-owners.')
 ]),
 s('Find commands and shared libraries','Locate executable and library files on a merged-/usr system.',ready,[
  p('Merged directories',tree('/usr','/usr/bin','/usr/lib'),['ls -l /bin /sbin /lib','which ls'],
   'Merged /usr systems use compatibility symlinks.',
   'On this host /bin points to /usr/bin. Historically those directories could live separately.',
   'The shell finds ls under /usr/bin here.',
   'Should /bin always be a separate directory?','No','Yes','Modern distributions commonly merge system directories.'),
  p('Shared libraries',route('Executable','ELF loader','Libraries'),['ldd /bin/ls','ls /usr/local/bin'],
   'Shared libraries supply code reused by executable programs.',
   'ldd lists dynamic dependencies of a trusted executable. Local administrator-installed commands typically live under /usr/local/bin.',
   'Use ldd on known trusted binaries, not unknown downloads.',
   'Where do local admin commands often live?','/usr/local/bin','/proc','proc describes kernel and process information.')
 ]),
 s('Locate settings and persistent data','Distinguish configuration from application state and service files.',ready,[
  p('Configuration',tree('/etc','ssh','nginx'),['cat /etc/hosts','cat /etc/ssh/sshd_config'],
   'Configuration describes how the host and services should behave.',
   'System-wide settings generally live in /etc as text files. Read the relevant file before editing.',
   'The lesson host contains a loopback mapping and SSH setting.',
   'Where do global service settings belong?','/etc','/tmp','Temporary files are not durable configuration.'),
  p('Data and logs',tree('/var','/var/lib','/var/log'),['ls /var/lib','ls /var/log'],
   'Changing data lives under /var, separate from settings.',
   'Application databases and state often live in /var/lib. Text logs commonly live in /var/log.',
   'Check the actual paths chosen by each service.',
   'Which path commonly holds database state?','/var/lib','/proc','proc provides a live virtual view.')
 ]),
 s('Read kernel and runtime paths','Read live kernel information and identify ephemeral runtime paths.',ready,[
  p('Virtual kernel data',tree('Kernel','/proc','/sys'),['cat /proc/meminfo | head -3','cat /sys/block/sda/size'],
   'proc and sys expose live kernel information, not ordinary files.',
   'Commands read virtual paths to inspect running state. Values can change as the machine runs.',
   'The block size listing shows the disk sector count.',
   'What produces /proc data?','Kernel','A text editor','The kernel generates these virtual records.'),
  p('Runtime and devices',list('/run|Runtime','/dev|Devices','/tmp|Temporary'),['ls /run','ls -l /dev/null'],
   'Runtime data and device nodes serve different purposes.',
   'Services place transient state under /run. Device nodes under /dev expose kernel interfaces.',
   'A leading c identifies the virtual character device /dev/null.',
   'What is /dev/null?','Character device','Directory','The device consumes written data.')
 ]),
 s('tmpfs & special filesystems','Mount and unmount a bounded temporary filesystem.',ready,[
  p('Volatile storage',route('Memory','tmpfs','/mnt/ram'),['cat /proc/filesystems','sudo mkdir -p /mnt/ram','sudo mount -t tmpfs -o size=16m tmpfs /mnt/ram'],
   'tmpfs stores data in memory and may use swap.',
   'Unlike persistent disk storage, tmpfs is temporary. A size limit restricts how much can be allocated.',
   'Create a small virtual mount with a sixteen MiB limit.',
   'What happens on unmount?','tmpfs contents lost','Data saved forever','tmpfs does not persist like ext4 on disk.'),
  p('Inspect and release',state('Mounted','df and unmount','Released'),['findmnt /mnt/ram','df -hT /mnt/ram','sudo umount /mnt/ram'],
   'Check mount type and size before using temporary storage.',
   'findmnt identifies the source and its options. Unmount releases the filesystem and uncovers the directory.',
   'A temporary mount is not a backup destination.',
   'Which tool checks the mount type?','findmnt','chmod','chmod changes access bits, not mount type.')
 ]),
 s('ext4 vs XFS & inodes','Inspect ext4 filesystem metadata and inode usage.',ready,[
  p('Filesystem types',list('ext4|General','XFS|Large files','Feature|Journaling'),['lsblk -f /dev/sdb1','sudo tune2fs -l /dev/sdb1'],
   'Use metadata tools that match the filesystem type.',
   'ext4 supports online growth and offline shrinking. XFS supports online growth but not ordinary shrinking.',
   'tune2fs lists metadata only for ext-family filesystems.',
   'Which tool lists ext4 metadata?','tune2fs -l','xfs_growfs','xfs_growfs expands mounted XFS.'),
  p('Inode pressure',route('File count','Inodes','Free entries'),['df -i /','df -hT /'],
   'A filesystem can run out of inodes before blocks.',
   'An inode records file metadata. Many tiny files can consume all available inode entries despite free byte capacity.',
   'Review both inode and byte usage for ext4.',
   'Which command reports inode use?','df -i','df -h','df -h reports space, not inode counts.')
 ]),
 s('Format a virtual partition','Confirm the disposable raw partition, format it as ext4 and verify its UUID.',fsRaw,[
  p('Check before format',route('sdb1','Inspect','Raw partition'),['lsblk -f /dev/sdb1','sudo blkid /dev/sdb1'],
   'Formatting erases existing filesystem metadata and can destroy data.',
   'Confirm the exact partition and its mount state first. The lab has one disposable raw partition for practice.',
   'Never run a format command on a production partition without authorization.',
   'What must be confirmed first?','Target is unused','Device has a name','The wrong target can destroy data.'),
  p('Create ext4',state('Raw slice','mkfs.ext4','ext4 · data'),[extFormat,'lsblk -f /dev/sdb1'],
   'mkfs creates a filesystem and a new filesystem identifier.',
   'Use -L to supply a readable label. The newly formatted filesystem is not mounted yet.',
   'The label data and an ext4 UUID confirm the format.',
   'What does mkfs.ext4 create?','Filesystem','Partition table','Partitioning must happen first.')
 ]),
 s('Measure filesystem capacity with df','Compare free space and filesystem type on root and boot.',ready,[
  p('Read byte usage',list('Size|Capacity','Used|Allocated','Avail|Usable'),['df -h /','df -hT /'],
   'df shows filesystem capacity, not a directory total.',
   'Human-readable units make large values easier to scan. Include -T to identify the filesystem type.',
   'Reserved space can make used plus available differ from total.',
   'What does df measure?','Filesystem blocks','One file size','Use other commands to inspect single files.'),
  p('Locate filesystem',route('Path','findmnt -T','Filesystem'),['findmnt -T /boot','df -hT /boot'],
   'Pass a path to identify its backing filesystem.',
   'Paths within different mounts can show different capacities. Use the source and mount point before investigating space.',
   'The boot partition has its own filesystem.',
   'Why check the mount point?','Find correct device','Change permissions','Storage pressure belongs to a specific filesystem.')
 ]),
 s('Find what is consuming disk space','Identify the large service log without deleting files.',full,[
  p('Detect pressure',route('Filesystem','df -h','High usage'),['df -h /var/log','df -i /'],
   'Check both byte capacity and inode usage at the affected mount.',
   'A busy log directory may live on the root filesystem. Inode exhaustion and byte exhaustion need different fixes.',
   'The virtual host simulates high root usage.',
   'What do high numbers in df tell you?','Capacity pressure','Exact culprit','df does not identify individual files.'),
  p('Locate large files',list('/var/log|Scan','sort -rh|Largest','service.log|44G'),['du -ah /var/log | sort -rh | head -5'],
   'du attributes allocated space to visible directory entries.',
   'Sort human-readable output and review the largest entries. Investigate ownership and retention before cleanup.',
   'The service log is the largest simulated consumer.',
   'What should happen before deleting a log?','Check retention','Delete everything','Logs may be important for operations or compliance.')
 ]),
 s('Attach a filesystem and persist it','Mount the prepared filesystem using a validated fstab entry.',persistFixture,[
  p('Mount filesystem',state('Mount point','Mount ext4','Data visible'),[mkdirData,fsMount,findData,dfData],
   'Mounting covers the previous contents at the mount point.',
   'The target must be a directory. A mounted filesystem replaces the visible view without deleting covered files.',
   'Inspect it with findmnt and df before writing data.',
   'What happens to files beneath a mount?','Temporarily hidden','Erased','Unmount reveals the original directory contents.'),
  p('Persist with UUID',route('Filesystem UUID','/etc/fstab','mount -a'),[umountData,'sudo cp /etc/fstab /etc/fstab.backup','cat fstab.entry','cat fstab.entry | sudo tee -a /etc/fstab','findmnt --verify','sudo mount -a',findData],
   'Validate fstab before rebooting and verify the actual mount.',
   'Use a stable filesystem UUID rather than a potentially changing device name. Keep a backup of fstab before edits.',
   'The six-field entry describes source, target, type, options, dump and check order.',
   'What tests an fstab entry without rebooting?','findmnt --verify','Power off','Validate and attempt mount before reboot.')
 ]),
 s('Release a busy mount safely','Discover a busy mount, leave its working directory and unmount.',covered,[
  p('Recognize busy',route('Open directory','umount','Target busy'),[mkdirData,fsMount,'cd /mnt/data',cmd(umountData,32),'sudo lsof +f -- /mnt/data'],
   'A filesystem cannot normally unmount while processes use it.',
   'A shell whose working directory is inside a mount can keep it busy. Use lsof to inspect the reference.',
   'This exercise intentionally creates a busy virtual mount.',
   'Why did umount fail?','Active reference','Missing partition','The working directory holds a reference.'),
  p('Release and verify',state('Busy path','cd / and sync','Unmounted'),['cd /','sync',umountData,'cat /mnt/data/underneath.txt'],
   'Release users of a mount before normal unmount.',
   'Leave the directory, flush pending writes and unmount. Avoid forced or lazy unmount as a first response.',
   'The underlying file is visible again after unmount.',
   'What is the safe first fix?','Leave busy path','Force detach','Forced detach can disrupt active applications.')
 ]),
 s('Check and repair an offline filesystem','Inspect, repair and recheck a disposable unmounted ext4 filesystem.',dirty,[
  p('Read-only check',route('Offline ext4','fsck -n','Errors found'),['lsblk -f /dev/sdb1',cmd('sudo fsck -n /dev/sdb1',4)],
   'Filesystem checks should normally run while the volume is offline.',
   'The -n option prevents modifications and reports errors. A nonzero exit status can identify unresolved issues.',
   'Never run a repair against a mounted writable filesystem.',
   'Which flag prevents repairs?','-n','-y','-y accepts repair prompts.'),
  p('Repair and prove',state('Errors','fsck repair','Clean check'),[cmd('sudo fsck -y /dev/sdb1',1),'sudo e2fsck -f -n /dev/sdb1'],
   'Recheck after repair to confirm remaining errors are cleared.',
   'The simulated offline repair may return code 1 to indicate corrected errors. Run a second read-only verification.',
   'Keep backups and understand filesystem-specific recovery tools.',
   'What proves the repairs succeeded?','Clean recheck','First exit alone','A separate verification detects remaining issues.')
 ]),
 s('Resize: resize2fs & xfs_growfs','Grow both ext4 and XFS to already-expanded virtual devices.',growFixture,[
  p('Grow ext4',route('Larger device','resize2fs','Larger ext4'),['lsblk /dev/sdb','sudo tune2fs -l /dev/sdb1','sudo resize2fs /dev/sdb1','sudo tune2fs -l /dev/sdb1'],
   'Expand the block device before growing its filesystem.',
   'The underlying partition has grown, but ext4 still records its original size. resize2fs expands it to the available boundary.',
   'The ext4 filesystem grows into its twenty GiB partition.',
   'Which command grows ext4?','resize2fs','xfs_growfs','xfs_growfs is only for mounted XFS.'),
  p('Grow XFS online',state('Mounted XFS','xfs_growfs','Capacity grows'),['df -hT /mnt/xfs','sudo xfs_growfs /mnt/xfs','df -hT /mnt/xfs'],
   'XFS grows on a mounted filesystem and uses the mount point.',
   'Check the source and mount type. The XFS filesystem here is mounted on its own larger virtual device.',
   'Verify the new capacity with df rather than only a partition listing.',
   'What does xfs_growfs target?','Mount point','Any raw disk','It grows a mounted XFS filesystem.')
 ],['sudo mkdir -p /mnt/xfs','sudo mount /dev/sdc1 /mnt/xfs']),
 s('Tour the tree then build a mount','Prepare the raw lab partition, mount ext4 and verify the entire path.',fsRaw,[
  p('Inspect and format',route('Device tree','Verify spare','Create ext4'),['lsblk -f /dev/sdb1',extFormat,'lsblk -f /dev/sdb1'],
   'Identify the target before creating a filesystem.',
   'Separate the device, the filesystem and the mount point. Do not format the mounted system partition.',
   'Create a new filesystem only on the disposable sdb1.',
   'What makes formatting safe in this lab?','Verified raw target','Root privileges alone','Root privileges do not protect wrong-device data.'),
  p('Mount and inspect',route('ext4','/mnt/data','Verify usage'),[mkdirData,fsMount,findData,dfData],
   'Verify filesystem type, source and capacity after mounting.',
   'Prepare a mount point and attach the device. The resulting directory belongs to the new filesystem.',
   'This completes the route from spare partition to file storage.',
   'What confirms the new mount?','findmnt and df','mkfs output only','Formatting alone cannot mount a filesystem.')
 ]),
];

const inspectDisks='lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS';
const pvs='sudo pvs', vgs='sudo vgs', lvs='sudo lvs';
const pvcreate='sudo pvcreate /dev/sdb';
const pvcreateSecond='sudo pvcreate /dev/sdc';
const vgcreate='sudo vgcreate vgdata /dev/sdb';
const vgextend='sudo vgextend vgdata /dev/sdc';
const lvcreate='sudo lvcreate -L 5G -n lvapp vgdata';
const formatLv='sudo mkfs.ext4 /dev/vgdata/lvapp';
const createMount='sudo mkdir -p /mnt/lvm-lab';
const mountLv='sudo mount /dev/vgdata/lvapp /mnt/lvm-lab';
const findLv='findmnt /mnt/lvm-lab';
const dfLv='df -h /mnt/lvm-lab';
const extendLv='sudo lvextend -r -L +2G /dev/vgdata/lvapp';
const snapLv='sudo lvcreate -L 2G -s -n lvapp_snap /dev/vgdata/lvapp';
const snapInspect='sudo lvs -o lv_name,origin,lv_size,data_percent';
const lvmFixtures={
 working:{pvs:['sdb'],group:['sdb'],lv:5,fs:5,dir:true,mounted:true,snap:0},
 blank:{pvs:[],group:[],lv:0,fs:0,dir:false,mounted:false,snap:0},
 pv:{pvs:['sdb'],group:[],lv:0,fs:0,dir:false,mounted:false,snap:0},
 vg:{pvs:['sdb','sdc'],group:['sdb','sdc'],lv:0,fs:0,dir:false,mounted:false,snap:0},
};
const lvmScenarios=[
 s('Why LVM?','Compare mounted filesystem capacity with unused volume-group space.',lvmFixtures.working,[
  p('Pooled storage',tree('VG storage','PV sdb','LV lvapp'),[inspectDisks,pvs],
   'LVM introduces flexible allocation between disks and filesystems.',
   'A physical volume contributes extents to a shared pool. A logical volume maps some of that pool into a device.',
   'A separate unused disk cannot expand a partition without a suitable storage layer.',
   'What does a PV contribute?','Extents','Directory names','The filesystem supplies file and directory names.'),
  p('Check capacity',list('VG size|10G','LV size|5G','VG free|5G'),[vgs,lvs,dfLv],
   'Volume-group free space and filesystem free space are distinct.',
   'vgs reports unallocated extents. df reports filesystem usage. An LV can grow only if space and filesystem support allow it.',
   'Review both numbers before planning a volume expansion.',
   'Which command reports unallocated group space?','vgs','df','df reports the mounted filesystem.')
 ]),
 s('Physical volumes','Inspect the raw virtual spare, initialize its PV and verify metadata.',lvmFixtures.blank,[
  p('Identify device',route('lsblk','Raw spare','PV candidate'),[inspectDisks],
   'Inspect filesystem signatures and mounts before initializing a PV.',
   'A physical volume can be a whole device or a partition. Confirm the specific disposable target before writing metadata.',
   'The virtual /dev/sdb has no existing filesystem or mounted data.',
   'What must be checked before pvcreate?','Device and mounts','Only hostname','Initialization modifies storage metadata.'),
  p('Write metadata',state('Raw spare','pvcreate','LVM PV'),[pvcreate,pvs],
   'pvcreate initializes LVM metadata, not a filesystem.',
   'The device is now a PV and can contribute extents. It does not belong to a group automatically.',
   'pvs lists physical volumes and membership.',
   'Does pvcreate create ext4?','No','Yes','Formatting and mounting occur later.')
 ]),
 s('Volume groups','Create a group and extend it with a second verified PV.',lvmFixtures.pv,[
  p('Create the pool',route('PV sdb','vgcreate','vgdata'),[pvs,vgcreate,vgs],
   'A volume group combines allocatable extents from its PVs.',
   'Group capacity is the pool total, not a guarantee of redundancy. Inspect membership before creating more volumes.',
   'The initial ten GiB PV belongs to vgdata.',
   'Which command creates the group?','vgcreate','lvcreate','lvcreate allocates a logical volume inside a group.'),
  p('Add capacity',tree('vgdata','PV sdb','PV sdc'),[inspectDisks,pvcreateSecond,vgextend,pvs,vgs],
   'vgextend attaches an initialized PV to an existing group.',
   'Initialize the second disposable device, then extend the group. Inspect both memberships and free extents.',
   'Two ten GiB PVs yield about twenty GiB of allocatable space.',
   'Does two-disk pooling give automatic redundancy?','No','Yes','Redundancy depends on explicit RAID or other protection.')
 ]),
 s('Logical volumes','Allocate a logical volume, create its filesystem and attach its mount.',lvmFixtures.vg,[
  p('Allocate LV',state('Free group','lvcreate','LV · 5G'),[vgs,lvcreate,lvs],
   'An LV is a virtual block device allocated from a VG.',
   'Specify size, name and the group that has free extents. The new device is empty and not mountable yet.',
   'lvapp reserves five GiB from vgdata.',
   'Does lvcreate create a filesystem?','No','Yes','Formatting is a separate operation.'),
  p('Format and mount',route('LV device','ext4','/mnt/lvm-lab'),[formatLv,createMount,mountLv,findLv,dfLv],
   'A formatted logical volume can be mounted like a partition.',
   'The new LV is disposable and empty, so create ext4, prepare a directory and mount it. Verify source and size.',
   'findmnt and df confirm the new logical filesystem.',
   'Which command verifies the actual mount?','findmnt','pvs','pvs lists physical volumes, not mounted paths.')
 ]),
 s('Growing a volume','Increase the mounted LV and its filesystem, then compare capacity.',lvmFixtures.working,[
  p('Check free space',list('VG free|5G','LV size|5G','Filesystem|5G'),[vgs,lvs,dfLv],
   'Check group capacity and current filesystem before extending.',
   'The LV and its filesystem have their own current size. The group must contain enough free extents for growth.',
   'Two GiB will be added to the existing five GiB volume.',
   'What determines allocatable space?','VG free extents','File count alone','File count does not tell you free extents.'),
  p('Extend both layers',state('LV · 5G','lvextend -r','LV · 7G'),[extendLv,lvs,dfLv],
   'lvextend -r requests resizing both LV and filesystem.',
   'This ext4 example can grow while mounted. The filesystem should report its larger size after the operation succeeds.',
   'The group now has three GiB free and lvapp has seven GiB.',
   'What checks that the filesystem grew?','df','pvs only','pvs does not report mounted filesystem capacity.')
 ]),
 s('Snapshots','Allocate a classic snapshot and inspect its relationship to the origin.',lvmFixtures.working,[
  p('Check origin',route('Origin LV','Free extents','Snapshot plan'),[lvs,vgs],
   'Snapshots require space for changed blocks.',
   'A classic snapshot tracks changes to the origin using copy-on-write storage. The origin remains writable.',
   'The example group has enough free capacity for two GiB.',
   'What must a snapshot retain?','Changed blocks','Only a label','Changed-block capacity is essential.'),
  p('Create and monitor',tree('lvapp','Origin writes','lvapp_snap'),[snapLv,snapInspect],
   'Classic snapshots become invalid if their change storage fills.',
   'Allocate a bounded snapshot and inspect the origin and Data%. A snapshot is not an independent off-device backup.',
   'Monitor its usage and remove it when no longer needed.',
   'Is a snapshot a complete disaster-recovery backup?','No','Yes','Loss of the underlying group may lose both volumes.')
 ]),
 s('Recap: build a virtual LVM stack','Build an LV from the verified spare, mount it and then grow it.',lvmFixtures.blank,[
  p('Assemble the stack',route('Verified PV','vgdata','lvapp'),[inspectDisks,pvcreate,vgcreate,lvcreate,lvs],
   'Build the stack in order from physical device to logical allocation.',
   'Verify the spare, initialize its PV, create the group and allocate five GiB. Check that the LV appears.',
   'The root device remains outside the model and untouched.',
   'Which sequence is correct?','PV → VG → LV','LV → PV → VG','An LV needs an existing volume group.'),
  p('Mount and grow',route('LV · 5G','Mount and grow','ext4 · 7G'),[formatLv,createMount,mountLv,dfLv,extendLv,dfLv],
   'Verify capacity both before and after growing mounted storage.',
   'Format the empty virtual LV, prepare the mount, and inspect capacity. Then request the two GiB extension.',
   'The final df result reports seven GiB of capacity.',
   'Which check demonstrates completed growth?','df after extend','Only lvcreate','LV creation alone does not prove filesystem growth.')
 ]),
];

// A bounded teaching model for LVM. It intentionally has no real disk access,
// shell delegation, or support for arbitrary LVM commands.
function lvmModel(fixture) {
 const data = structuredClone(fixture);
 const size = () => data.group.length*10;
 const free = () => size()-data.lv-data.snap;
 const ok = (out='')=>({code:0,out});
 const fail = (err,code=1)=>({code,err});
 function run(command) {
  switch(command) {
   case inspectDisks: return ok(['NAME SIZE FSTYPE MOUNTPOINTS','sda 50G','├─sda1 1G vfat /boot','└─sda2 49G ext4 /',...['sdb','sdc'].flatMap(d=>[
    d+' 10G '+(data.pvs.includes(d)?'LVM2_member':''),
    ...(data.lv && d==='sdb' && data.group.includes(d)?['└─vgdata-lvapp '+data.lv+'G '+(data.fs?'ext4':'')+(data.mounted?' /mnt/lvm-lab':'')]:[]),
   ])].join('\n'));
   case pvs: return ok('PV VG PSize\n'+data.pvs.map(d=>'/dev/'+d+' '+(data.group.includes(d)?'vgdata':'-')+' 10G').join('\n'));
   case vgs: return ok('VG #PV VSize VFree\n'+(data.group.length?'vgdata '+data.group.length+' '+size()+'G '+free()+'G':''));
   case lvs: return ok('LV VG LSize\n'+(data.lv?'lvapp vgdata '+data.lv+'G':'')+(data.snap?'\nlvapp_snap vgdata '+data.snap+'G':''));
   case pvcreate: case pvcreateSecond: {
    const d=command.endsWith('sdc')?'sdc':'sdb';
    if(data.pvs.includes(d)) return fail('Physical volume already exists.');
    data.pvs.push(d); return ok('Physical volume "/dev/'+d+'" successfully created.');
   }
   case vgcreate:
    if(!data.pvs.includes('sdb')||data.group.length) return fail('Need an unused physical volume and new group.');
    data.group.push('sdb'); return ok('Volume group "vgdata" successfully created.');
   case vgextend:
    if(!data.group.length||!data.pvs.includes('sdc')||data.group.includes('sdc')) return fail('Need an existing group and a separate unused PV.');
    data.group.push('sdc'); return ok('Volume group "vgdata" successfully extended.');
   case lvcreate:
    if(data.lv||free()<5) return fail('No matching free allocation or the LV already exists.');
    data.lv=5; return ok('Logical volume "lvapp" created.');
   case formatLv:
    if(!data.lv||data.fs||data.mounted) return fail('Refusing to format an existing or unavailable filesystem.');
    data.fs=data.lv; return ok('Created ext4 filesystem on the empty virtual LV.');
   case createMount: data.dir=true; return ok();
   case mountLv:
    if(!data.fs||!data.dir||data.mounted) return fail('Need an ext4 LV, unused mountpoint and directory.');
    data.mounted=true; return ok();
   case findLv:
    return data.mounted?ok('TARGET SOURCE FSTYPE\n/mnt/lvm-lab /dev/mapper/vgdata-lvapp ext4'):fail('Mount not found.');
   case dfLv:
    return data.mounted?ok('Filesystem Size Used Avail Use% Mounted on\n/dev/mapper/vgdata-lvapp '+data.fs+'G 32M '+(data.fs*.95-32/1024).toFixed(1)+'G 1% /mnt/lvm-lab'):fail('The virtual LV is not mounted.');
   case extendLv:
    if(!data.lv||!data.fs||free()<2) return fail('Need a formatted LV and at least 2 GiB of free extents.');
    data.lv+=2; data.fs+=2;return ok('Size of logical volume vgdata/lvapp changed to '+data.lv+' GiB.\nFilesystem resized to '+data.fs+' GiB.');
   case snapLv:
    if(!data.lv||data.snap||free()<2) return fail('Need an origin LV and 2 GiB of free snapshot space.');
    data.snap=2;return ok('Logical volume "lvapp_snap" created.');
   case snapInspect:
    return ok('LV Origin LSize Data%\n'+(data.lv?'lvapp - '+data.lv+'G':'')+(data.snap?'\nlvapp_snap lvapp '+data.snap+'G 0.00':''));
   default: return fail('Unsupported command in this guided LVM model.',127);
  }
 }
 return {run,status:()=>['Virtual LVM · '+data.pvs.length+' PV',data.group.length?'VG free · '+free()+'G':'No VG',data.mounted?'Mounted · '+data.fs+'G':data.lv?'LV · '+data.lv+'G':'No LV']};
}

const scenarios = {disks:diskScenarios,filesystems:filesystemScenarios,lvm:lvmScenarios};
function getModel(id, spec) {
 if(id==='lvm') return lvmModel(spec.fixture);
 const shell=createShell({fixtures:structuredClone(spec.fixture)});
 for(const setup of spec.setup) {
  const result=shell.run(setup);
  if(result.code) throw new Error('Virtual storage fixture setup failed: '+setup+' '+result.err);
 }
 return {run:command=>shell.run(command),status:()=>{
  const spareDisk=shell.state.blockDisks.sdb;
  const slices=Object.keys(spareDisk.partitions);
  const partition=spareDisk.partitions[1];
  if(id==='filesystems' && spec.title.startsWith('tmpfs')) return ['Virtual web01','tmpfs · 16M',shell.state.mounts['/mnt/ram']?'Mounted · /mnt/ram':'tmpfs · unmounted'];
  if(id==='filesystems' && spec.title.startsWith('Resize:')) {
   const xfs=shell.state.blockDisks.sdc.partitions[1].fs;
   return ['Virtual web01','ext4 · '+Math.round(partition.fs.sizeBytes/2**30)+'G','XFS · '+Math.round(xfs.sizeBytes/2**30)+'G'];
  }
  return ['Virtual web01',spareDisk.table ? spareDisk.table.toUpperCase()+' · '+slices.length+' slice(s)' : 'Spare · raw',
   partition?.mount ? 'Mounted · '+partition.mount : partition?.fs ? partition.fs.type+' · unmounted' : 'No filesystem'];
 }};
}
const normalize = value => typeof value==='string' ? cmd(value) : value;
function outputLines(result, command) {
 const text=[result.out,result.err&&result.err.split('\n').map(line=>'! '+line).join('\n')].filter(Boolean).join('\n');
 const rows=text.split('\n').filter(Boolean);
 // Preserve critical evidence instead of cutting off identifiers or the completed partition table.
 const fdiskDraft=command.includes('printf ') && command.includes('sudo fdisk ');
 const chosen=fdiskDraft
  ? rows.filter(row=>/^(Changes will remain|Created a new partition|Disklabel type:|Device\s|\/dev\/|The partition table has been altered)/.test(row))
  : rows.length>6?[...rows.slice(0,4),...rows.slice(-2)]:rows;
 const wrap=row=>{
  if(row.length<=72)return [row];
  const tokens=row.match(/\S+="[^"]*"|\S+/g) ?? [row], lines=[];
  let current='';
  for(const token of tokens){
   if(current && current.length+1+token.length>72){lines.push(current);current='  '+token;}
   else current+=(current?' ':'')+token;
  }
  if(current)lines.push(current);
  return lines.flatMap(line=>line.length<=72?[line]:line.match(/.{1,72}/g));
 };
 const lines=chosen.flatMap(wrap);
 const excerpt=chosen.length!==rows.length || rows.some(line=>line.length>72);
 return [...(excerpt?['[Selected virtual output]']:[]),...lines];
}
function authoredCourse(id, specs) {
 return course('Hands-on storage workflows on a disposable virtual host. Never changes your machine.',specs.length*7,
  specs.map((spec,i)=>{
   const model=getModel(id,spec);
   const parts=spec.parts.map((a,j)=>{
    const term=a.commands.flatMap(rawCommand=>{
     const input=normalize(rawCommand), result=model.run(input.text);
     if(result.code!==input.code) throw new Error(id+' step '+(i+1)+' command '+input.text+' returned '+result.code+' expected '+input.code+': '+result.err);
     return ['$ '+input.text,...outputLines(result,input.text)];
    });
    return part(id+'-'+(i+1)+'-'+(j+1),a.label,a.label,a.visual,term,a.body,a.key,a.example,a.prompt,a.answer,a.other,a.hint);
   });
   const questions=spec.parts.map(a=>quiz(a.prompt,a.answer,a.other,a.hint));
   return step(spec.title,spec.goal,parts,questions);
  }));
}
function createLab(id,oneBasedStep) {
 const spec=scenarios[id][oneBasedStep-1];
 if(!spec) throw new RangeError('Unknown '+id+' step '+oneBasedStep);
 const model=getModel(id,spec);
 const sequence=spec.parts.flatMap(a=>a.commands.map(normalize));
 let progress=0;
 return {
  goal:spec.goal+' Commands affect only the virtual lab.',
  commands:sequence.map(x=>x.text),
  status:()=>model.status(),
  run(command) {
   const input=String(command).trim();
   const planned=sequence.some(action=>action.text===input);
   if(progress===sequence.length) return {code:planned?2:127,err:planned?'Exercise already completed.':'Unsupported command in this guided scenario.',solved:false,hint:'Goal was reached. Reset to repeat the exercise.'};
   const expected=sequence[progress];
   if(input!==expected.text) return {code:planned?2:127,err:planned?'This guided scenario uses ordered steps.':'Unsupported command in this guided scenario.',solved:false,hint:'Next: '+expected.text};
   const result=model.run(expected.text);
   if(result.code!==expected.code) return {...result,solved:false,hint:'Unexpected virtual state. Reset and retry.'};
   progress++;
   return {...result,solved:progress===sequence.length,hint:progress<sequence.length?'Next: '+sequence[progress].text:''};
  },
 };
}

export const PARTS=Object.fromEntries(Object.entries(scenarios).map(([id,specs])=>[id,authoredCourse(id,specs)]));
export const LABS=Object.fromEntries(Object.keys(scenarios).map(id=>[id,n=>createLab(id,n)]));

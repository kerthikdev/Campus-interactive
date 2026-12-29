import { course, step, part, quiz } from './operations.js';
import { systemLab } from './system-lab-model.js';
import { bootLab } from './boot-lab-model.js';

// Every terminal and lab below is an isolated, fictional Linux host.
// An action marked "model" is a finite simulation of an operation the shared
// browser shell does not implement (firmware, boot targets, block swap, etc.).
const act = (command, output = '', mode = 'shell') => ({ command, output, mode });
const model = (command, output = '') => act(command, output, 'model');
const P = (label, title, visual, actions, explanation, key, example, prompt, answer, other, hint) =>
  ({ label, title, visual, actions, explanation, key, example, prompt, answer, other, hint });
const S = (title, goal, parts) => ({ title, goal, parts });

const boot = [
 S('From power button to login', 'Trace the boot handoff and identify the running system manager.', [
  P('Firmware handoff','Firmware chooses the boot entry',['route','Power on','Firmware','Bootloader'],
   [model('cat /proc/cmdline','BOOT_IMAGE=/boot/vmlinuz-6.8.0-45-generic root=UUID=lab ro')],
   'Firmware initializes hardware. It selects a boot entry and launches the next program.\nThe kernel command line is evidence from a boot that reached Linux.',
   'Locate the last successful handoff.','A kernel command line proves the loader reached Linux.',
   'If Linux prints its command line, what has already run?','The bootloader','The login shell','Login happens after the kernel starts.'),
  P('Userspace','Identify PID 1 after the root handoff',['route','Kernel','Root FS','systemd'],
   [model('ps -p 1 -o comm=','systemd')],
   'Linux mounts or discovers the root filesystem before starting its main userspace manager.\nPID 1 is systemd on this host, not the interactive shell.',
   'PID 1 identifies the system manager.','A running systemd confirms userspace started.',
   'What is PID 1 here?','systemd','bash','The interactive shell is started later.')
 ]),
 S('BIOS and UEFI', 'Identify firmware mode before inspecting its boot mechanism.', [
  P('Firmware mode','Check whether the kernel booted via EFI',['tree','Firmware','Legacy BIOS','UEFI'],
   [model('ls /sys/firmware/efi','efivars  fw_platform_size  runtime')],
   'An available EFI sysfs directory is evidence of EFI boot on a typical Linux PC.\nLegacy BIOS uses boot code from a selected disk.',
   'Identify the active firmware mode.','The example host exposes EFI variables.',
   'What does this host use?','UEFI','Legacy BIOS','EFI runtime data is present.'),
  P('Boot entry','Inspect the EFI application selected by firmware',['route','Boot entry','EFI partition','EFI loader'],
   [model('efibootmgr -v','BootCurrent: 0001\nBoot0001* ubuntu HD(1,GPT,...)/File(\\EFI\\ubuntu\\shimx64.efi)')],
   'UEFI boot entries point to EFI applications on an EFI System Partition.\nDo not modify entries just to inspect them.',
   'Read the configured entry before changing it.','BootCurrent identifies the entry used this time.',
   'Where does UEFI normally find a loader?','EFI partition','Swap partition','Swap is not an EFI application store.')
 ]),
 S('GRUB', 'Compare the running kernel with installed choices; verify a saved future entry without rebooting.', [
  P('Kernel choices','Inspect the installed menu candidates',['tree','GRUB menu','Current kernel','Older kernel'],
   [model('ls /boot/vmlinuz*','/boot/vmlinuz-6.8.0-40-generic\n/boot/vmlinuz-6.8.0-45-generic'), model('uname -r','6.8.0-45-generic')],
   'GRUB can offer multiple installed kernels. An older working entry can help diagnose a new boot problem.\nA file listing does not prove which release is running.',
   'Installed and running kernels can differ.','A menu can contain both installed releases.',
   'Which command reveals the running release?','uname -r','ls /boot','The boot directory lists installed images.'),
  P('Config sources','Read GRUB input settings without rewriting a menu',['route','Defaults','Generator','grub.cfg'],
   [model('grep GRUB_TIMEOUT /etc/default/grub','GRUB_TIMEOUT=5'),
    model('grep GRUB_DEFAULT /etc/default/grub','GRUB_DEFAULT=saved'),
    model("grep -E 'submenu|menuentry' /boot/grub/grub.cfg",
      "menuentry 'Ubuntu, Linux 6.8.0-45' --id 'linux-45' {\nsubmenu 'Advanced options for Ubuntu' --id 'advanced' {\n  menuentry 'Ubuntu, Linux 6.8.0-40' --id 'linux-40' {"),
    model('sudo grub-editenv /boot/grub/grubenv list','saved_entry=linux-45'),
    model("sudo grub-set-default 'advanced>linux-40'"),
    model('sudo grub-editenv /boot/grub/grubenv list','saved_entry=advanced>linux-40'),
    model('uname -r','6.8.0-45-generic')],
   'GRUB_DEFAULT=saved lets a saved menu ID select the next normal boot. Inspect the generated menu IDs before changing a selected entry.\nThe training machine saves the older entry, but no reboot occurs and the running release stays unchanged.',
   'Saved future entry and running kernel are separate.','After setting the older ID, uname still reports 6.8.0-45-generic.',
   'Does saving an older menu entry immediately load its kernel?','No','Yes','The saved choice applies to a later boot; the current kernel does not change.')
 ]),
 S('Kernel and initramfs', 'Connect the kernel to early storage support and verify the real root.', [
  P('Early userspace','Inspect initramfs and kernel images',['route','Loader','Kernel RAM','initramfs'],
   [model('ls /boot/initrd.img*','/boot/initrd.img-6.8.0-45-generic'),
    model('lsinitramfs /boot/initrd.img-6.8.0-45-generic','scripts/local-top/cryptroot\nusr/sbin/cryptsetup\nusr/lib/modules/6.8.0-45-generic/kernel/fs/ext4/ext4.ko')],
   'The loader commonly starts Linux with an initramfs image. Early userspace contains tools and drivers needed to reach the root device.\nThe displayed excerpt shows supported early userspace tools, not proof of which storage path is in use.',
   'Early userspace prepares the real root.','An encrypted or logical-volume root can need early tools.',
   'What helps reach an encrypted root?','initramfs tools','Login shell','The root must be reachable before a normal login.'),
  P('Root handoff','Verify the mounted real root after boot',['route','Storage driver','Real root','systemd'],
   [model('findmnt /','TARGET SOURCE    FSTYPE OPTIONS\n/      /dev/vda2 ext4   rw,relatime')],
   'When early userspace finds the root filesystem, the system can switch to it.\nThe source and filesystem type identify what is actually mounted.',
   'Verify the real root instead of guessing.','The example root is mounted read-write.',
   'What does findmnt / inspect?','The root mount','All boot entries','Firmware boot entries need a separate inspection.')
 ]),
 S('systemd boot targets', 'Separate current targets from the default configured for future boots.', [
  P('Read default','Inspect the current default target',['route','Default link','systemd','Graphical'],
   [model('systemctl get-default','graphical.target'),
    model('systemctl list-units --type=target --state=active','UNIT              LOAD   ACTIVE SUB    DESCRIPTION\ngraphical.target  loaded active active Graphical Interface\nlocal-fs.target   loaded active active Local File Systems\nmulti-user.target loaded active active Multi-User System')],
   'The default target tells systemd what to activate on a normal boot. Its dependency graph includes other units. Independent units can start concurrently.',
   'Default target describes future normal boots.','A graphical target commonly includes multi-user services.',
   'Are all units started in a fixed serial order?','No, dependencies order them','Yes, every unit','Independent jobs may run concurrently.'),
  P('Change default','Set a future default in the fictional host',['state','Graphical','set-default','Multi-user'],
   [model('sudo systemctl set-default multi-user.target'),
    model('systemctl get-default','multi-user.target'),
    model('systemctl list-units --type=target --state=active','UNIT              LOAD   ACTIVE SUB    DESCRIPTION\ngraphical.target  loaded active active Graphical Interface\nlocal-fs.target   loaded active active Local File Systems\nmulti-user.target loaded active active Multi-User System')],
   'set-default updates the future default. It does not immediately stop the current graphical session.\nActual isolate operations may terminate services, so this lab does not isolate.',
   'Future target and running units are different.','The new default is multi-user.target while graphical.target remains active.',
   'Does set-default switch the current system immediately?','No','Yes','Isolate is the operation that changes the active target now.')
 ]),
 S('Rescue and emergency mode', 'Gather mount and failed-unit evidence before planning an authorized repair.', [
  P('Recovery mount','Distinguish a minimal environment from a normal boot',['tree','Recovery','Rescue','Emergency'],
   [model('findmnt -no OPTIONS /','ro,relatime')],
   'Rescue mode starts basic maintenance services. Emergency mode starts fewer units and may leave root read-only.\nUse an authorized console and inspect its state.',
   'Check root options before attempting repair.','The fictional emergency root is read-only.',
   'What does ro mean?','Read-only','Root owner','Mount options describe write access.'),
  P('Failed unit','Read failed units without rebooting',['route','systemd','Failed mount','Repair plan'],
   [model('systemctl --failed','UNIT         LOAD   ACTIVE SUB\ndata.mount   loaded failed failed'),
    model('systemctl show local-fs.target -p Requires -p After','Requires=data.mount systemd-remount-fs.service\nAfter=data.mount systemd-remount-fs.service'),
    model('systemctl show data.mount -p What -p Where -p ActiveState','What=/dev/disk/by-uuid/data-lab\nWhere=/data\nActiveState=failed'),
    model('journalctl -b -u data.mount -n 3 --no-pager','Dec 27 12:04:20 web01 systemd[1]: Mounting data.mount...\nDec 27 12:04:20 web01 mount[425]: device not found\nDec 27 12:04:20 web01 systemd[1]: Failed to mount data.mount.')],
   'A failed mount can block a target. The unit name gives a starting point for diagnostics. The dependency, expected device and journal narrow the cause.\nDo not repair unknown devices blindly or bypass authentication.',
   'Find the failed dependency before repair.','A failed data mount is different from a broken kernel.',
   'What should be inspected first?','The failed mount dependency','Replace the kernel immediately','Evidence points to a specific mount.')
 ]),
 S('Recap: diagnose the boot chain','Find the first failed handoff and record a safe next check.', [
  P('Basic evidence','Confirm firmware, kernel, and userspace evidence',['route','Firmware','Linux','PID 1'],
   [model('uname -r','6.8.0-45-generic'), model('ps -p 1 -o comm=','systemd')],
   'The running kernel and PID 1 prove that the firmware and bootloader handed off successfully.\nA later failure needs later-stage evidence.',
   'Do not restart diagnosis at a successful stage.','A userspace failure can occur with a healthy kernel.',
   'If systemd is running, which stage has succeeded?','Kernel handoff','Every service','PID 1 alone does not prove all units are healthy.'),
  P('Boot result','Check which target is intended and which unit failed',['route','Default target','Dependency','Failed unit'],
   [model('systemctl get-default','multi-user.target'),model('systemctl --failed','UNIT         LOAD   ACTIVE SUB\nbackup.mount loaded failed failed'),
    model('systemctl show backup.mount -p What -p Where -p ActiveState','What=/dev/disk/by-uuid/backup-lab\nWhere=/backup\nActiveState=failed'),
    model('journalctl -b -u backup.mount -n 3 --no-pager','Dec 27 12:04:20 web01 systemd[1]: Mounting backup.mount...\nDec 27 12:04:20 web01 mount[425]: device not found\nDec 27 12:04:20 web01 systemd[1]: Failed to mount backup.mount.')],
   'The target and failing unit narrow down the boot incident. Check its expected source, mount point and logs before considering remediation.',
   'Use evidence to narrow the scope.','A failing backup mount calls for mount diagnostics.',
   'What is the best next step?','Inspect backup.mount','Rewrite every boot entry','The evidence already isolates a later-stage problem.')
 ])
];

const kernel = [
 S('Working with the kernel','Identify the running kernel and distinguish modules from the core.',[
  P('Running kernel','Read the kernel release',['route','Application','Linux kernel','Device'],
   [act('uname -r','6.8.0-45-generic')],
   'Applications use system calls to request kernel services. The kernel manages resources and communicates with hardware.',
   'Inspect the running kernel first.','The release identifies the kernel that is actually active.',
   'What mediates system calls?','Kernel','Terminal emulator','A terminal displays user-space interaction.'),
  P('Loaded features','Inspect loadable kernel features',['tree','Linux','Built-in code','Modules'],
   [act('lsmod','Module                  Size  Used by\next4                 1024000  1\noverlay              204800  0')],
   'Linux can include drivers inside the image or load additional modules. The list shows currently loaded modules, not every supported feature.',
   'Loaded modules are a subset of supported features.','A built-in driver need not appear in lsmod.',
   'Does lsmod list built-in drivers?','No','Yes','Built-in drivers are already part of the kernel image.')
 ]),
 S('uname: which kernel?','Check running release and architecture separately from installed packages.',[
  P('Release','Identify the active release',['route','Terminal','uname -r','Release'],
   [act('uname -r','6.8.0-45-generic'),act('ls /boot/vmlinuz*','/boot/vmlinuz-6.8.0-45-generic\n/boot/vmlinuz-6.8.0-50-generic')],
   'uname -r reads the running kernel release. A newer package on disk is not necessarily booted.',
   'Running release differs from installed images.','The 6.8.0-50 image is installed, but uname still reports 6.8.0-45.',
   'Does an installed update prove the new kernel runs?','No','Yes','uname reports what is running now.'),
  P('Architecture','Read the machine architecture',['list','Release|6.8.0-45','Machine|x86_64','Kernel|Linux'],
   [act('uname -m','x86_64'),act('uname -rm','6.8.0-45-generic x86_64')],
   'Machine architecture matters when checking compatibility. It is separate from the release string.',
   'Compare release and machine architecture together.','A module build must fit its running kernel.',
   'Which option reports machine architecture?','-m','-r','The -r option reports the release.')
 ]),
 S('lsmod: loaded modules','Inspect loaded modules and read installed metadata.',[
  P('Live list','Read the active module names',['list','Module|overlay','Size|204800','Used by|0'],
   [act('lsmod','Module                  Size  Used by\next4                 1024000  1\noverlay              204800  0')],
   'lsmod formats loaded-module information from procfs. The Used by column gives reference information for the loaded module.',
   'Check references before considering removal.','The unused overlay has zero references; ext4 is in use.',
   'What does Used by help identify?','References','Package age','Reference information can explain a busy module.'),
  P('Metadata','Find metadata for the overlay module',['route','Module files','modinfo','Metadata'],
   [act('modinfo overlay','license:        GPL\ndescription:    Overlay filesystem'),
    act('modinfo -F filename overlay','/lib/modules/6.8.0-45-generic/kernel/fs/overlayfs/overlay.ko')],
   'modinfo reads metadata from an installed module file. A module can be installed even if not loaded.',
   'Installed metadata is different from runtime state.','The guided transcript shows selected metadata; use both modinfo and lsmod.',
   'Can modinfo show an installed unloaded module?','Yes','No','Metadata comes from disk, not the live module list.')
 ]),
 S('modprobe: load and unload','Plan and cycle an unused overlay module on the isolated practice host.',[
  P('Dependency plan','Preview module insertion without changing the host',['route','modprobe','Dependency plan','Module'],
   [model('modprobe --show-depends overlay','insmod /lib/modules/6.8.0-45-generic/kernel/fs/overlayfs/overlay.ko')],
   'modprobe uses installed module metadata to handle dependencies. Preview the insertion plan before making changes.',
   'Preview dependencies before insertion.','The demonstration shows an overlay insertion plan.',
   'Which tool resolves dependencies?','modprobe','insmod','insmod accepts a file and does not resolve dependencies.'),
  P('Unload and load','Cycle an unused module and check the result',['state','Loaded','Remove / load','Loaded again'],
   [act('sudo modprobe -r overlay'),act('lsmod','Module                  Size  Used by\next4                 1024000  1'),
    act('sudo modprobe overlay'),act('lsmod','Module                  Size  Used by\next4                 1024000  1\noverlay              204800  0')],
   'Removal is shown only for the unused fictional module. Referenced modules must not be force-removed. Verify after both changes.',
   'Only remove an unused practice module.','The module disappears and reappears in the live list.',
   'Should a busy production module be forced out?','No','Yes','Removing a used module can disrupt kernel services.')
 ]),
 S('sysctl: tune parameters','Read, change, and restore an illustrative runtime setting.',[
  P('Read setting','Inspect the active reclaim preference',['route','procfs','sysctl','Current value'],
   [act('sysctl vm.swappiness','vm.swappiness = 60')],
   'sysctl reads selected runtime kernel settings. vm.swappiness is a relative reclaim preference, not a percentage of memory.',
   'Record the original value before changing it.','The fictional original swappiness is 60.',
   'Is swappiness a percentage of used memory?','No','Yes','It is a relative cost preference for reclaim.'),
  P('Runtime tune','Apply an illustrative value and restore it',['state','60','Runtime tune','60 restored'],
   [act('sudo sysctl -w vm.swappiness=30','vm.swappiness = 30'),act('sysctl vm.swappiness','vm.swappiness = 30'),
    act('sudo sysctl -w vm.swappiness=60','vm.swappiness = 60'),
    act('cat /etc/sysctl.d/99-lab.conf','vm.swappiness = 60'),
    act('sysctl vm.swappiness','vm.swappiness = 60')],
   'A sysctl -w write affects the running kernel. Approved persistent configuration can live in /etc/sysctl.d. This practice restores its initial value.',
   'Runtime changes need a rollback value.','The lab compares the persistent setting, which remains 60, with runtime before and after rollback.',
   'Will sysctl -w alone normally persist across reboot?','No','Yes','Persistent settings require an appropriate config file.')
 ]),
 S('Recap: inspect and tune','Verify runtime identity, module state, and a setting before making a recommendation.',[
  P('Identity check','Confirm release and installed module metadata',['route','Release','Architecture','Module info'],
   [act('uname -rm','6.8.0-45-generic x86_64'),act('modinfo overlay','license:        GPL\ndescription:    Overlay filesystem')],
   'A compatibility check starts with the running release and reported machine architecture. The metadata can identify the installed feature.',
   'Confirm identity before choosing a module.','Release and selected module metadata are separate checks.',
   'What identifies the active release?','uname -r','modinfo alone','Module metadata does not identify the active kernel.'),
  P('Health check','Review module list and tuning without modification',['route','Modules','Runtime setting','Evidence'],
   [act('lsmod','Module                  Size  Used by\next4                 1024000  1\noverlay              204800  0'),
    act('sysctl vm.swappiness','vm.swappiness = 60')],
   'Document the loaded modules and current settings. A change is justified by measured behavior and requires a recovery plan.',
   'Collect evidence before tuning.','Record current module and reclaim state.',
   'What should motivate kernel tuning?','Measured workload evidence','A random value','Tuning without evidence can make performance worse.')
 ])
];

const swap = [
 S('Memory, swap and storage','Compare RAM and swap without confusing allocated space with traffic.',[
  P('Memory','Read memory availability',['route','RAM pages','Reclaim','Backing store'],
   [model('free -h','       total   used   free  shared  buff/cache  available\nMem:   7.7Gi  2.1Gi  3.0Gi   52Mi     2.6Gi      5.3Gi\nSwap:     0B     0B     0B')],
   'Linux may reclaim file cache and move anonymous pages to swap. Swap can provide backing storage, but it is not a substitute for faster RAM.',
   'Available memory matters more than free alone.','Caches may be reclaimable even when free RAM is low.',
   'Which field estimates memory usable without swap?','Available','Free only','Available includes reclaimable resources.'),
  P('Swap areas','Inspect active swap devices and files',['tree','Swap','Partition','File'],
   [act('swapon --show')],
   'A swap area must be activated to appear in swapon --show. A backing device or file can exist without active swap.',
   'Inspect active swap areas separately.','An empty list means no active area in this fictional workspace.',
   'Does an allocated file automatically become swap?','No','Yes','It needs a valid signature and activation.')
 ]),
 S('Swap partitions','Identify a dedicated virtual partition and understand its signature and active state.',[
  P('Choose target','Verify the intended training partition',['list','vda2|Root ext4','vdb1|Data ext4','vdb2|Lab swap'],
   [model('lsblk -f','NAME FSTYPE LABEL\nvda2  ext4   root\nvdb1  ext4   data\nvdb2         lab-swap')],
   'A swap partition is a block-device area reserved for swap. Initialization overwrites the target signature and may destroy existing content.',
   'Verify the exact disposable target before formatting.','The lab target is vdb2, not the root or data partition.',
   'Which partition may this fictional lab initialize?','/dev/vdb2','/dev/vda2','vda2 contains the mounted root.'),
  P('Signature and state','Model swap initialization, activation, and verification',['state','Unused partition','Activate','Swap active'],
   [model('sudo mkswap /dev/vdb2','Setting up swapspace version 1, size = 1 GiB'),
    model('sudo swapon /dev/vdb2'),model('swapon --show','NAME      TYPE SIZE USED PRIO\n/dev/vdb2 partition 1G 0B -2')],
   'mkswap sets a swap signature on the selected target. swapon activates it. Use an authorized device and check its type and usage after activation.',
   'Signature and activation are separate operations.','The modeled list now contains the lab partition.',
   'Which command makes valid swap active?','swapon','mkswap','mkswap initializes a signature only.')
 ]),
 S('Swap files','Prepare a private disposable swap file and verify activation in the browser sandbox.',[
  P('Allocate privately','Create a bounded lab file and restrict its access',['route','Allocate file','Mode 0600','Owner only'],
   [act('fallocate -l 128M swapfile'),act('chmod 600 swapfile'),act("stat -c '%a %s %n' swapfile",'600 134217728 swapfile')],
   'A swap file needs suitable filesystem backing and restrictive permissions. This browser uses a virtual 128 MiB file, with no actual disk allocation.',
   'Restrict access before initializing the file.','Mode 0600 limits normal access to its owner.',
   'What mode should protect the practice swap file?','0600','0777','Swap can contain sensitive memory contents.'),
  P('Activate file','Initialize the fictional file and list its state',['route','mkswap','swapon','Active swap'],
   [act('sudo mkswap swapfile','Setting up swapspace version 1, size = 128M'),
    act('sudo swapon swapfile'),act('swapon --show','NAME      TYPE SIZE USED PRIO\n/home/alex/swapfile file 128M 0B -2')],
   'mkswap marks the new file as swap. swapon activates it. Real Linux filesystems have backing constraints that the lab does not emulate.',
   'Confirm activation rather than assuming success.','The virtual file appears in the active list.',
   'What distinguishes an enabled swap file?','It appears in swapon --show','Its filename','A filename does not make an area active.')
 ]),
 S('Tuning swappiness','Observe current swappiness, try a runtime value, then restore it.',[
  P('Read baseline','Inspect the relative reclaim preference',['list','Current|60','Lower|File reclaim','Higher|Swap reclaim'],
   [act('sysctl vm.swappiness','vm.swappiness = 60')],
   'Swappiness expresses relative reclaim cost. It is not a memory threshold. Current kernels generally accept values from 0 to 200.',
   'Treat swappiness as relative cost.','The fictional baseline is 60.',
   'Does swappiness=30 mean swap starts at 30% RAM?','No','Yes','The value weights reclaim choices, not RAM usage.'),
  P('Try and restore','Change the sandbox setting and confirm the rollback',['state','60','Try 30','60 restored'],
   [act('sudo sysctl -w vm.swappiness=30','vm.swappiness = 30'),
    act('sysctl vm.swappiness','vm.swappiness = 30'),
    act('sudo sysctl -w vm.swappiness=60','vm.swappiness = 60'),
    act('cat /etc/sysctl.d/99-lab.conf','vm.swappiness = 60'),act('sysctl vm.swappiness','vm.swappiness = 60')],
   'A runtime experiment should have a baseline, measurement, and rollback. Persist only approved values after observing the real workload.',
   'Restore the original runtime value.','The exercise ends with runtime and saved values both at 60.',
   'What makes a good tuning experiment?','Measure and roll back','Set a random permanent value','Tuning needs a baseline and evidence.')
 ]),
 S('Storage monitoring','Distinguish disk capacity, inode counts, swap capacity, and interval activity.',[
  P('Filesystem capacity','Inspect free blocks and inode counts',['list','Disk blocks|Capacity','Inodes|Entries','Swap|Separate'],
   [model('df -h /','Filesystem Size Used Avail Use% Mounted on\n/dev/sda1   40G  18G   20G  48% /'),
    model('df -i /','Filesystem Inodes IUsed IFree IUse% Mounted on\n/dev/sda1  1048576 94208 954368 9% /')],
   'df reports mounted filesystem capacity. Inode exhaustion can prevent creation of new directory entries even when data blocks remain.',
   'Check blocks and inodes separately.','A filesystem can have free blocks but no free inodes.',
   'Which command checks inode capacity?','df -i','swapon --show','Swap area use is a different resource.'),
  P('Interval activity','Read swap usage and sampling rates',['route','Swap list','vmstat','Rate evidence'],
   [act('swapon --show','NAME      TYPE SIZE USED PRIO\n/dev/vdb2 partition 1G 256M -2'),
    model('free -h','       total   used   free  shared  buff/cache  available\nMem:   7.7Gi  7.2Gi  120Mi   52Mi     392Mi      128Mi\nSwap:    1Gi  256Mi  768Mi'),
    model('vmstat 1 3',' r b swpd    free si so us sy id wa\n 1 0 262144  122880  0  0  8  3 89  0\n 1 0 262160  122752 16 32  8  3 89  0\n 1 0 262160  122880  0  0  8  3 89  0')],
   'swapon gives capacity and usage; vmstat si and so show page movement rates. The first rate row averages since boot. Later rows describe intervals.',
   'Existing swap usage is not an activity rate.','One sample has active paging; the last has no movement despite 256 MiB resident swap.',
   'Which tool samples swap-in and swap-out?','vmstat','df','df measures filesystem space, not paging rates.')
 ]),
 S('Recap: manage swap safely','Practice activation, verify headroom, and deactivate only the lab area.',[
  P('Prepare area','Create and activate the isolated lab file',['route','Private file','Signature','Active'],
   [act('fallocate -l 64M finalswap'),act('chmod 600 finalswap'),
    act('sudo mkswap finalswap','Setting up swapspace version 1, size = 64M'),act('sudo swapon finalswap')],
   'Verify free disk capacity and filesystem support before creating real swap. This exercise uses virtual backing and no hardware. The new area is isolated.',
   'Initialize only newly prepared backing.','A fresh private practice file is prepared and activated.',
   'Can mkswap overwrite existing content?','Yes','No','Its signature write can damage other data.'),
  P('Verify and retire','Inspect usage and release the lab swap area',['state','Swap active','Check and off','Area inactive'],
   [act('swapon --show','NAME      TYPE SIZE USED PRIO\n/home/alex/finalswap file 64M 0B -2'),model('free -h','       total   used   free  shared  buff/cache  available\nMem:   7.7Gi  2.1Gi  3.0Gi   52Mi     2.6Gi      5.3Gi\nSwap:   64Mi     0B   64Mi'),
    act('sudo swapoff finalswap'),act('swapon --show')],
   'Before swapoff, confirm the system can move its resident swapped pages elsewhere. The fictional area is unused. Verify it disappears after deactivation.',
   'Check memory headroom before swapoff.','This unused virtual area can be safely deactivated.',
   'What is needed before disabling used swap?','Sufficient memory headroom','A larger file name','Pages need backing after swapoff.')
 ])
];

const backup = [
 S('Backup strategies','Identify independent copies and a complete restore chain.',[
  P('Independent copies','Read the prepared 3-2-1 backup plan',['tree','Original','Separate disk','Off-site copy'],
   [model('cat backup-plan.txt','copies: original, local disk, off-site vault\nmedia: primary disk, independent backup storage')],
   'Three copies include the original. Use two independent storage types, with one copy off site. Same-device copies cannot protect against its failure.',
   'Independence is essential for resilience.','The plan keeps one copy outside the primary site.',
   'Does another folder on the same disk protect disk loss?','No','Yes','A failed disk can destroy both folders.'),
  P('Restore chain','Read the full and incremental manifest',['route','Full backup','Increment 1','Increment 2'],
   [model('cat restore-manifest.txt','full-001.tar\nincrement-002.tar\nincrement-003.tar'),
    act('ls backups','full-001.tar  increment-002.tar  increment-003.tar'),
    act('tar -tf backups/full-001.tar','project/\nproject/report.txt\nproject/settings.ini'),
    act('tar -xOf backups/full-001.tar project/report.txt','Campus bulletin draft'),
    act('tar -xOf backups/increment-002.tar project/report.txt','Campus bulletin verified')],
   'Incremental backups store changes since their reference point. Keep all required pieces and test the restore chain, not just the newest file. These examples use illustrative file-set archives, not native tar incremental format.',
   'Keep the base and required increments.','The base archive holds a draft; the next file-set archive holds the revised report.',
   'Can the newest incremental always restore everything?','No','Yes','It typically depends on earlier backup data.')
 ]),
 S('tar: archives','Archive a project, list its members, and preserve the source.',[
  P('Create archive','Store the project directory in a tar archive',['route','Project tree','tar -cf','Archive'],
   [act('tar -cf project.tar project/'),act('tar -tf project.tar','project/\nproject/report.txt\nproject/settings.ini')],
   'tar collects files and directories into an archive. The plain tar format does not compress data by itself. Creating an archive preserves the source.',
   'List archive members before relying on them.','The listing includes each file beneath the project directory.',
   'Does plain tar automatically gzip data?','No','Yes','Compression needs a compression option or program.'),
  P('Compress archive','Create a compressed tar and inspect it',['route','Project tree','tar -czf','Gzip archive'],
   [act('tar -czf project.tar.gz project/'),act('tar -tzf project.tar.gz','project/\nproject/report.txt\nproject/settings.ini')],
   'The z option tells tar to use gzip. The compressed archive can still be listed without extracting into a directory.',
   'Compression and archiving are distinct concepts.','The same project members are included.',
   'Which option invokes gzip with tar?','-z','-t','The -t operation lists members.')
 ]),
 S('gzip: compression','Keep an original file, verify decoded content, and distinguish compression from archiving.',[
  P('Keep source','Compress the practice log without replacing it',['state','app.log','gzip -k','Both files'],
   [act('gzip -k app.log'),act('ls app.log app.log.gz','app.log\napp.log.gz')],
   'gzip compresses a stream or named file. By default a successful named-file operation replaces its input; -k keeps the original.',
   'Use -k when the source must remain.','The original and .gz names are both available.',
   'Which option preserves the source?','-k','-d','The -d option decompresses.'),
  P('Read decoded data','Read compressed bytes without overwriting files',['route','app.log.gz','gzip -dc','Text stream'],
   [act('gzip -dc app.log.gz','2026-12-27 INFO ready')],
   'The -d option decompresses and -c writes the output to standard output. The input remains compressed and unchanged.',
   'Use stdout to inspect without replacing the source.','The decoded content matches the original sample.',
   'Does gzip -dc replace the compressed file?','No','Yes','The -c output goes to standard output.')
 ]),
 S('rsync: efficient copies','Preview a local synchronization, copy the contents, and compare one restored file.',[
  P('Dry run','Preview directory synchronization',['route','Source','Compare','Dry run'],
   [act('rsync -ani project/ mirror/','>f+++++++++ report.txt\n>f+++++++++ settings.ini')],
   'rsync usually compares size and modification time to skip unchanged files. A dry run previews a transfer without modifying either tree.',
   'Preview synchronization before changes.','The trailing slash selects the source contents.',
   'What does -n request?','Dry run','Delete files','A dry run does not modify the destination.'),
  P('Copy and compare','Synchronize the practice files and validate content',['route','Project files','rsync -ai','Mirror'],
   [act('rsync -ai project/ mirror/','>f+++++++++ report.txt\n>f+++++++++ settings.ini'),act('diff project/report.txt mirror/report.txt')],
   'A trailing slash copies source contents directly into the destination directory. Compare a known file after the transfer.',
   'Verify copied data after synchronization.','No diff output means these two sample files match.',
   'Does a trailing slash copy the directory name itself?','No, its contents','Yes, always','The slash requests the contents rather than the source container.')
 ]),
 S('Restoring','Extract a verified archive into a new directory and compare a trusted sample.',[
  P('Inspect backup','Create and inspect a practice backup before restoration',['route','Trusted source','Archive','Member list'],
   [act('tar -cf restore.tar project/'),act('tar -tf restore.tar','project/\nproject/report.txt\nproject/settings.ini')],
   'Review archive member paths before extraction. Treat unfamiliar archives cautiously and avoid elevated privileges when possible.',
   'Inspect names before extracting.','The archive lists the selected project tree.',
   'Why inspect archive paths?','Check intended members','Increase compression','Inspection helps catch unintended destinations or members.'),
  P('Restore and test','Extract into an empty folder and compare sample content',['route','Archive','Restore test','Compare'],
   [act('mkdir restore-test'),act('tar -xf restore.tar -C restore-test'),
    act('diff project/report.txt restore-test/project/report.txt'),
    act('diff project/settings.ini restore-test/project/settings.ini')],
   'A fresh restore directory prevents this exercise from overwriting the trusted original. Compare content and relevant metadata before actual replacement.',
   'Restore into a separate directory first.','No output from diff means the sample matches.',
   'Where should a restore test run?','A fresh folder','Over the only original','Keep original data safe until the restore is validated.')
 ]),
 S('Recap: backup and restore','Complete a local compressed backup and verify a restore without replacing source files.',[
  P('Create backup copy','Archive the source and inspect member names',['route','Project data','Compressed tar','List members'],
   [act('tar -czf final.tar.gz project/'),act('tar -tzf final.tar.gz','project/\nproject/report.txt\nproject/settings.ini')],
   'The archive choice should match recovery needs. This sandbox creates a local test copy; a real backup plan needs independent storage and retention.',
   'A successful write is not proof of recovery.','List the backup and perform a separate restore test.',
   'Does a local test archive by itself meet 3-2-1?','No','Yes','Independent media and an off-site copy are still needed.'),
  P('Test recovery','Extract the compressed image and validate its file',['route','Compressed backup','Test extraction','Content match'],
   [act('mkdir final-test'),act('tar -xzf final.tar.gz -C final-test'),
    act('diff project/report.txt final-test/project/report.txt'),
    act('diff project/settings.ini final-test/project/settings.ini')],
   'Rehearse recovery before an incident. Verify representative content and application behavior. Real recovery also checks ownership, permissions, and consistency.',
   'Recovery is the outcome, not just copying.','The restored sample and original compare equal.',
   'What validates backup usefulness?','A tested restore','Archive name alone','A name does not prove the data can be recovered.')
 ])
];

const topics = { boot, kernel, swap, backup };
export const PARTS = Object.fromEntries(Object.entries(topics).map(([id, lessons]) => [
 id, course({
  boot: 'Follow boot handoffs and diagnose the fictional server safely.',
  kernel: 'Inspect runtime kernel identity, modules, and controlled settings.',
  swap: 'Explore swap backing, activation, and reclaim on a virtual host.',
  backup: 'Practice verified local backups and isolated restore tests.'
 }[id], lessons.length * 12, lessons.map((lesson, i) => {
  const parts = lesson.parts.map((p, j) => part(
   id + '-' + (i + 1) + '-' + (j + 1), p.label, p.title, p.visual,
   p.actions.flatMap(a => ['$ ' + a.command, ...a.output.split('\n').filter(Boolean)]),
   p.explanation, p.key, p.example, p.prompt, p.answer, p.other, p.hint
  ));
  return step(lesson.title, lesson.goal, parts, lesson.parts.map(p => quiz(p.prompt,p.answer,p.other,p.key)));
 }))
]));

function makeLab(id, oneBasedStep) {
 const lesson = topics[id][oneBasedStep - 1];
 if (!lesson) throw new RangeError('Unknown practice step');
 return id==='boot' ? bootLab(oneBasedStep,lesson) : systemLab(id,oneBasedStep,lesson);
}
export const LABS = Object.fromEntries(Object.keys(topics).map(id=>[id,n=>makeLab(id,n)]));

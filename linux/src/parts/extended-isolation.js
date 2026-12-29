// Virtual-only labs for namespaces, cgroup v2, containers and automation.
// All lab results are derived from independent bounded training fixtures. No host execution.
import { course, step, part, quiz } from './operations.js';
import { namespaceLab } from './namespaces-lab-model.js';
import { createCgroupsLab } from './cgroups-lab-model.js';
import { createAutomationLab } from './automation-lab-model.js';
import { containerLab } from './containers-lab-model.js';

const route = (a,b,c) => ['route',a,b,c];
const state = (a,b,c) => ['state',a,b,c];
const tree = (a,b,c) => ['tree',a,b,c];
const list = (a,b,c) => ['list',a,b,c];
const run = (command, out='', badge='Checked', code=0) => ({command,out,badge,code});
const card = (label, visual, commands, explanation, key, example, prompt, answer, alternative, hint) =>
  ({label,visual,commands,explanation,key,example,prompt,answer,alternative,hint});
const section = (title, goal, ...cards) => ({title,goal,cards});

const namespaces = [
  section('Linux Namespaces','Compare handles and identify a shared namespace.',
    card('Private views',tree('Linux kernel','Process A','Process B'),[
      run('lsns -t mnt','NS         TYPE NPROCS PID COMMAND\n4026531841 mnt       3   1 systemd\n4026532400 mnt       1 420 bash','Mount views listed')],
      'Processes share one kernel. Mount namespaces give each group its own mount table.',
      'Namespaces isolate resource views, not the kernel.',
      'A host shell and a lab shell can have different mount views.',
      'What is shared by both processes?','The kernel','Every mount table','A namespace can provide a distinct mount table.'),
    card('Compare handles',list('Host|4026531841','Lab|4026532400','Type|mnt'),[
      run('readlink /proc/1/ns/mnt','mnt:[4026531841]','Host ID read'),
      run('readlink /proc/420/ns/mnt','mnt:[4026532400]','Different views confirmed')],
      'Compare handles of the same namespace type. Different inode numbers identify different namespaces in this example.',
      'Compare like namespace types.',
      'Both links begin with mnt, but the inode numbers differ.',
      'Do the mount links match?','No','Yes','Their numeric identifiers are different.')),
  section('Inspect namespaces with lsns','Inspect a known lab PID and its mount namespace.',
    card('Inventory',route('procfs','lsns','Mount table'),[
      run('lsns -t mnt -p 420','NS         TYPE NPROCS PID COMMAND\n4026532400 mnt       1 420 bash','PID 420 found')],
      'lsns lists visible namespaces. Permissions and PID visibility may restrict what it reports.',
      'An inventory may be incomplete.',
      'One lab PID can belong to several different namespace types.',
      'Does lsns guarantee a host-wide inventory?','No','Yes','Visibility depends on procfs and permission checks.'),
    card('Namespace links',route('PID 420','procfs link','Namespace ID'),[
      run('ls -l /proc/420/ns/mnt','lrwxrwxrwx 1 root root 0 Dec 25 12:00 mnt -> mnt:[4026532400]','Handle found'),
      run('readlink /proc/420/ns/mnt','mnt:[4026532400]','Mount handle read')],
      'Namespace handles appear under /proc/PID/ns. A symbolic link exposes a namespace identifier.',
      'Inspect the intended PID and namespace type.',
      'The link for PID 420 identifies its mount namespace.',
      'Which file identifies its mount view?','/proc/420/ns/mnt','/proc/420/status','Status contains process data, not the mount namespace handle.')),
  section('PID namespaces','Create a simulated PID namespace and inspect its internal PID.',
    card('Outer and inner',tree('One task','Host PID 420','Inner PID 1'),[
      run('sudo unshare --pid --fork --mount-proc bash','','Private PID shell')],
      'A child may have one PID in its own namespace and another in an ancestor. A new PID namespace applies to children.',
      'Fork a child and mount matching procfs.',
      'PID 420 in the host may appear as PID 1 inside the new namespace.',
      'Why use --fork?','Create a child','Create a VM','unshare applies a new PID namespace to children.'),
    card('Process view',list('PID|1','Command|bash','Scope|Private'),[
      run('ps -o pid,ppid,comm','  PID  PPID COMMAND\n    1     0 bash\n    7     1 ps','Inner PID verified'),
      run('exit','','Returned to host')],
      'A fresh procfs shows tasks in the new PID namespace. A procfs from the host would show the wrong scope.',
      'Inspect PID visibility inside the lab shell.',
      'Inside the namespace, the shell is PID 1 and ps is its child.',
      'Will the host still see the child?','Yes','No','An ancestor namespace can see tasks in its child namespaces.')),
  section('Mount namespaces','Create a private mount view and compare a lab mount.',
    card('Propagation',route('Host tree','Private copy','Lab shell'),[
      run('findmnt -no PROPAGATION /','shared','Propagation checked'),
      run('sudo unshare --mount --propagation private bash','','Private mount tree')],
      'Mount namespaces isolate mount tables. Shared propagation can carry mount events between peer mounts.',
      'Make the lab tree private before mounting.',
      'A disposable private mount tree prevents this lab mount event from reaching the original tree.',
      'Why use private propagation?','Prevent propagation','Share mount events','Shared mounts can propagate mount events to peers.'),
    card('Inside only',state('Empty lab dir','Mount tmpfs','Private mount'),[
      run('mount -t tmpfs tmpfs /mnt/ns-lab','','Private tmpfs mounted'),
      run('findmnt --mountpoint /mnt/ns-lab','TARGET      SOURCE FSTYPE OPTIONS\n/mnt/ns-lab tmpfs  tmpfs  rw,relatime','Private mount verified'),
      run('exit','','Private shell exited')],
      'A prepared empty directory receives tmpfs in the new namespace. The outside mount table stays unchanged in this lab.',
      'Verify the exact mount point inside the namespace.',
      'Leaving the final lab shell releases this private view.',
      'Does the private mount require a physical disk?','No','Yes','tmpfs is a memory-backed filesystem.')),
  section('Network namespaces','Connect and verify two isolated virtual network stacks.',
    card('Separate stacks',tree('Host kernel','lab-a','lab-b'),[
      run('sudo ip netns add lab-a','','lab-a created'),
      run('sudo ip netns add lab-b','','Two stacks created')],
      'Network namespaces have separate devices, routing tables and protocol stacks.',
      'A new stack does not inherit every host interface.',
      'Two disposable namespaces will communicate through a virtual Ethernet pair.',
      'What separates their routing tables?','Network namespaces','PID namespaces','PID namespaces isolate process ID visibility.'),
    card('Virtual link',route('lab-a','veth pair','lab-b'),[
      run('sudo ip link add veth-a type veth peer name veth-b','','Pair created'),
      run('sudo ip link set veth-a netns lab-a','','Endpoint A placed'),
      run('sudo ip link set veth-b netns lab-b','','Endpoints isolated'),
      run('sudo ip -n lab-a addr add 192.0.2.1/30 dev veth-a','','Address A assigned'),
      run('sudo ip -n lab-b addr add 192.0.2.2/30 dev veth-b','','Address B assigned')],
      'A veth pair has two connected endpoints. Place each endpoint in its namespace and assign documentation addresses.',
      'Both ends need suitable addresses and link state.',
      '192.0.2.1 and 192.0.2.2 share a /30 documentation subnet.',
      'Which object connects the stacks?','A veth pair','A UID map','A UID map relates user identities.'),
    card('Enable and test',route('192.0.2.1','Echo request','192.0.2.2'),[
      run('sudo ip -n lab-a link set veth-a up','','Link A up'),
      run('sudo ip -n lab-b link set veth-b up','','Link B up'),
      run('sudo ip netns exec lab-a ping -c 1 192.0.2.2',
        '64 bytes from 192.0.2.2: icmp_seq=1 ttl=64 time=0.2 ms\n1 packets transmitted, 1 received, 0% packet loss','Peer reachable')],
      'Bring both virtual links up before testing the peer. This example is entirely synthetic and sends no packets.',
      'Verify peer reachability from inside the intended namespace.',
      'The echo reply demonstrates the lab pair is connected.',
      'What does the ping prove?','This peer responds','Internet access','A local peer response does not prove internet connectivity.')),
  section('UTS and IPC namespaces','Change a private hostname and verify IPC isolation.',
    card('Private name',tree('Host kernel','host-demo','ns-lab'),[
      run('hostname','host-demo','Host name observed'),
      run('sudo unshare --uts --ipc bash','','Private UTS and IPC'),
      run('hostname ns-lab','','Private hostname set')],
      'A UTS namespace holds a hostname and NIS domain name. An IPC namespace isolates System V IPC and POSIX message queues.',
      'Rename only the private UTS view.',
      'The private shell uses ns-lab while the host remains host-demo.',
      'Which type owns hostname?','UTS','IPC','IPC namespaces isolate specific communication objects.'),
    card('Verify isolation',list('Inside|ns-lab','IPC|No queues','Outside|host-demo'),[
      run('hostname','ns-lab','Private name verified'),
      run('ipcs -q','------ Message Queues --------\nkey        msqid      owner      perms      used-bytes   messages','Private queue list'),
      run('exit','','Returned to host'),
      run('hostname','host-demo','Host name unchanged')],
      'The new IPC view has no System V message queues yet. Returning outside shows the original hostname.',
      'Compare the inside and outside resource views.',
      'The same hostname command produces different results in different UTS namespaces.',
      'Did the host get renamed?','No','Yes','The change was made in the private UTS view.')),
  section('User namespaces','Map the caller to inner root and inspect the UID map.',
    card('Map identities',route('Host UID 1000','UID mapping','Inner UID 0'),[
      run('id -u','1000','Outer UID read'),
      run('unshare --user --map-root-user bash','','Mapped user shell'),
      run('id -u','0','Inner UID read')],
      'User namespaces map inside numeric IDs to outside IDs. UID 0 inside the lab maps to the unprivileged caller.',
      'Inner root is not host root.',
      'Unprivileged user namespaces depend on distribution and site policy.',
      'Does inner UID 0 grant host root?','No','Yes','The mapping and owning namespace constrain privileges.'),
    card('Read mapping',list('Inside start|0','Outside start|1000','Length|1'),[
      run('cat /proc/self/uid_map','         0       1000          1','UID mapping verified'),
      run('exit','','Returned to host')],
      'The three fields show the inside start, parent start and range length.',
      'Read the mapping before interpreting a numeric UID.',
      'The mapping 0 1000 1 maps only UID 0 to parent UID 1000.',
      'What is the mapped parent UID?','1000','0','The second column gives the parent start.')),
  section('Create and enter namespaces','Verify a known target and enter only its UTS namespace.',
    card('Verify target',route('Verified PID','lsns','UTS handle'),[
      run('ps -p 420 -o pid,comm','  PID COMMAND\n  420 bash','Lab target verified'),
      run('lsns -t uts -p 420','NS         TYPE NPROCS PID COMMAND\n4026532411 uts       1 420 bash','UTS handle verified')],
      'A prepared lab shell has PID 420. Inspect the target and namespace type before running a command in it.',
      'Choose a verified target, not an arbitrary PID.',
      'The lsns result identifies the target shell’s UTS namespace.',
      'What should you verify before nsenter?','Target PID and type','Only the command name','A command name can match multiple processes.'),
    card('Enter selected view',route('Host shell','nsenter --uts','Private name'),[
      run('sudo nsenter --target 420 --uts hostname','ns-lab','Target hostname read'),
      run('hostname','host-demo','Host shell unchanged')],
      'nsenter runs a program in selected namespaces associated with a target. It does not move the calling shell in this example.',
      'Select only the namespace type needed.',
      'The joining hostname command sees ns-lab; the host command sees host-demo.',
      'Did nsenter join every namespace?','No','Yes','Only the UTS namespace was requested.')),
  section('Recap','Compare namespace identities, resource views and resource limits.',
    card('Inspect views',tree('One kernel','Namespace A','Namespace B'),[
      run('lsns -p 420','NS         TYPE NPROCS PID COMMAND\n4026532400 mnt       1 420 bash\n4026532411 uts       1 420 bash','Namespace membership read')],
      'A container can combine PID, mount, network, UTS, IPC and user namespaces. Each type controls a distinct resource view.',
      'Namespace types solve different visibility problems.',
      'A process can share a user namespace yet have a private network namespace.',
      'Does one namespace isolate every resource?','No','Yes','Each namespace type has its own resource scope.'),
    card('Inspect resources',route('PID 420','Cgroup path','Resource policy'),[
      run('cat /proc/420/cgroup','0::/lab/lesson','Cgroup path compared')],
      'Cgroups account for or control resource consumption. Namespace handles alone do not define a CPU or memory budget.',
      'Combine visibility isolation and separate resource policies.',
      'A workload can have a private PID view and a 50% CPU quota.',
      'What provides CPU budgets?','Cgroups','UTS namespaces','UTS namespaces isolate hostnames and NIS domain names.')),
];

const cgroups = [
  section('Control Groups (cgroups)','Identify a process group and the resource controllers available.',
    card('Workload groups',tree('Host resources','Web group','Worker group'),[
      run('cat /proc/self/cgroup','0::/lab','Unified group path')],
      'A cgroup organizes processes and accounts for or constrains resource consumption.',
      'A cgroup policy applies to its workload group.',
      'Separate web and worker groups can receive distinct resource policies.',
      'What does a cgroup group?','Processes','Filesystems','A cgroup groups tasks for resource accounting and control.'),
    card('Controllers',list('cpu|Available','memory|Available','pids|Available'),[
      run('cat /sys/fs/cgroup/cgroup.controllers','cpuset cpu io memory hugetlb pids','Controllers read')],
      'Controllers expose resources that a parent can make available to child cgroups.',
      'Inspect available controllers before configuring children.',
      'The simulated host advertises CPU, memory, I/O and task controllers.',
      'Does cgroup.controllers prove every limit is configured?','No','Yes','Availability is distinct from configured limits.')),
  section('The cgroup hierarchy','Confirm a unified v2 hierarchy and inspect child-controller controls.',
    card('Version check',route('Linux host','findmnt','cgroup2'),[
      run('findmnt -T /sys/fs/cgroup -o FSTYPE,TARGET','FSTYPE  TARGET\ncgroup2 /sys/fs/cgroup','v2 confirmed')],
      'Cgroup v2 uses a unified hierarchy. V1 can use different controller hierarchies and interface filenames.',
      'Detect the hierarchy version before choosing interface files.',
      'The lab uses cgroup2, so v2 filenames such as cpu.max apply.',
      'Which filesystem identifies v2?','cgroup2','tmpfs','tmpfs alone is not a cgroup v2 mount.'),
    card('Child policies',tree('Delegated parent','CPU child','Memory child'),[
      run('printf \'%s\\n\' "$LAB_CGROUP"','/sys/fs/cgroup/lab','Delegated path verified'),
      run('cat "$LAB_CGROUP/cgroup.controllers"','cpu io memory pids','Parent controls listed'),
      run('cat "$LAB_CGROUP/cgroup.subtree_control"','cpu io memory pids','Enabled children controls')],
      'LAB_CGROUP points to an authorized delegated parent. The subtree control file identifies which controllers are enabled for children.',
      'Configure only your delegated subtree.',
      'CPU, memory, I/O and task controllers are enabled for the child group.',
      'Which file lists controllers enabled for children?','cgroup.subtree_control','cgroup.procs','cgroup.procs lists member processes.')),
  section('Create and assign a group','Create a virtual group, attach verified lab PID 420 and verify it.',
    card('Create leaf',tree('Delegated parent','Existing child','lesson'),[
      run('mkdir "$LAB_CGROUP/lesson"','','Empty group created'),
      run('ps -p 420 -o pid,comm','  PID COMMAND\n  420 sleep','Lab PID verified')],
      'An authorized v2 delegated subtree can contain child cgroup directories. Verify the lab process before changing membership.',
      'Use a verified disposable PID in the delegated hierarchy.',
      'The lab process is sleep with PID 420.',
      'Can we safely choose an arbitrary host PID?','No','Yes','Verify the intended workload before changing its membership.'),
    card('Assign process',route('PID 420','cgroup.procs','Lesson group'),[
      run('echo 420 > "$LAB_CGROUP/lesson/cgroup.procs"','','PID attached'),
      run('cat "$LAB_CGROUP/lesson/cgroup.procs"','420','Membership verified')],
      'Writing a PID to cgroup.procs moves the process subject to delegation and permission checks.',
      'Verify the target group’s process list after moving.',
      'The output lists the single lab process 420.',
      'What does cgroup.procs list?','Member process IDs','CPU quota values','CPU quota is controlled by cpu.max in v2.')),
  section('CPU weight and quota','Compare CPU weight with a 50% hard bandwidth quota.',
    card('Relative share',list('Worker A|100','Worker B|200','Condition|Contention'),[
      run('cat "$LAB_CGROUP/lesson/cpu.weight"','100','Default weight read'),
      run('echo 200 > "$LAB_CGROUP/lesson/cpu.weight"','','Weight raised'),
      run('cat "$LAB_CGROUP/lesson/cpu.weight"','200','New weight verified')],
      'CPU weight is relative among siblings under contention. A larger weight does not reserve a fixed number of cores.',
      'Weight affects competition; it is not a hard cap.',
      'A weight of 200 can receive more relative share than 100 when both compete.',
      'Does weight 200 mean two CPUs?','No','Yes','Weight is dimensionless and relative to siblings.'),
    card('Bandwidth limit',state('No quota','50000 / 100000','Half CPU'),[
      run('cat "$LAB_CGROUP/lesson/cpu.max"','max 100000','Initial quota read'),
      run('echo 50000 100000 > "$LAB_CGROUP/lesson/cpu.max"','','Half-CPU quota set'),
      run('cat "$LAB_CGROUP/lesson/cpu.max"','50000 100000','Quota verified')],
      'cpu.max contains quota and period in microseconds. The quota is 50,000 microseconds each 100,000-microsecond period.',
      'A quota may throttle even without sibling contention.',
      'This bandwidth limit equals half of one CPU on average.',
      'What does max mean in the first field?','No configured quota','No CPU time','The max token removes that group bandwidth cap.')),
  section('Memory limits and events','Inspect usage, configure a memory.high threshold and check event counters.',
    card('Pressure threshold',list('Current|64 MiB','High|96 MiB','Max|128 MiB'),[
      run('cat "$LAB_CGROUP/lesson/memory.current"','67108864','Usage read'),
      run('echo 100663296 > "$LAB_CGROUP/lesson/memory.high"','','96 MiB threshold set'),
      run('cat "$LAB_CGROUP/lesson/memory.high"','100663296','High threshold verified')],
      'memory.high can trigger reclaim and throttling when pressure exceeds the threshold. It does not directly invoke the OOM killer.',
      'Treat memory.high as a pressure boundary.',
      'The current usage is 64 MiB and the threshold is 96 MiB.',
      'Is memory.high a strict maximum?','No','Yes','Memory can temporarily exceed high while reclaim runs.'),
    card('Memory cap & events',state('Memory pressure','Reclaim','OOM if needed'),[
      run('cat "$LAB_CGROUP/lesson/memory.max"','134217728','128 MiB cap read'),
      run('cat "$LAB_CGROUP/lesson/memory.events"','low 0\nhigh 3\nmax 0\noom 0\noom_kill 0','Event counters inspected')],
      'memory.max can lead to cgroup OOM if reclaim cannot reduce usage. Event counters help explain pressure and failures.',
      'Inspect counters before increasing or lowering limits.',
      'Three high events and zero OOM kills do not indicate a killed process.',
      'Did the sample group have OOM kills?','No','Yes','The oom_kill counter is zero.')),
  section('I/O limits and weights','Read the target block-device ID and inspect its I/O budget.',
    card('Identify device',route('Workload','Block device','Major:minor'),[
      run('lsblk -o NAME,MAJ:MIN','NAME   MAJ:MIN\nvda    252:0\n└─vda1 252:1','Device identified')],
      'I/O controls are device-specific. Match major and minor numbers to the intended device before tuning limits.',
      'Identify the correct device before interpreting a cap.',
      'The simulated disk is vda with device ID 252:0.',
      'Which identifier belongs in io.max?','252:0','The mount path','io.max identifies devices by major:minor.'),
    card('Read I/O policy',list('Device|252:0','Read B/s|1048576','Read IOPS|100'),[
      run('cat "$LAB_CGROUP/lesson/io.max"','252:0 rbps=1048576 wbps=max riops=100 wiops=max','Device cap read'),
      run('cat "$LAB_CGROUP/lesson/io.weight"','default 100','Relative weight read')],
      'io.max configures per-device read/write bandwidth and IOPS limits. io.weight sets a relative preference where effective.',
      'Distinguish bandwidth limits from relative weights.',
      'This example caps reads to 1 MiB/s and 100 I/O operations/s.',
      'What does rbps mean?','Read bytes per second','Read bytes per process','rbps limits read throughput in bytes per second.')),
  section('Task limits','Inspect task usage, its limit, and rejected-fork events.',
    card('Count tasks',list('Tasks|6','Limit|16','Headroom|10'),[
      run('cat "$LAB_CGROUP/lesson/pids.current"','6','Task count read'),
      run('cat "$LAB_CGROUP/lesson/pids.max"','16','Task ceiling read')],
      'The pids controller counts kernel tasks, including threads. New task creation is rejected when the hierarchy limit would be exceeded.',
      'Count tasks, not just distinct process names.',
      'The current count is six, with a ceiling of sixteen.',
      'Can threads count toward pids.max?','Yes','No','Threads are kernel tasks and contribute to the count.'),
    card('Inspect rejections',state('New task','Limit reached','Fork refused'),[
      run('cat "$LAB_CGROUP/lesson/pids.events"','max 2','Two limit events found')],
      'The max event counter records attempted task creation failures from the limit. Never demonstrate it using an uncontrolled host fork loop.',
      'Use counters to diagnose failed task creation.',
      'A max counter of two indicates prior limit events.',
      'Should we start a fork bomb to validate it?','No','Yes','Use an isolated, bounded workload and inspect existing counters.')),
  section('Slices, scopes and services','Inspect a simulated systemd-owned service and its resource properties.',
    card('Managed groups',tree('lesson.slice','Worker service','Other scope'),[
      run('systemctl show lesson-worker.service -p Slice -p ControlGroup',
        'Slice=lesson.slice\nControlGroup=/lesson.slice/lesson-worker.service','Service cgroup found')],
      'Slices group systemd units. Services manage processes and scopes track externally created processes.',
      'Use systemd resource properties for units it manages.',
      'The worker belongs to lesson.slice rather than a manually managed subtree.',
      'Which systemd object groups units?','Slice','Socket','Sockets represent IPC or network listening endpoints.'),
    card('Set CPU weight',route('systemctl','CPUWeight','Worker group'),[
      run('sudo systemctl set-property --runtime lesson-worker CPUWeight=200','','Runtime weight set'),
      run('systemctl show lesson-worker.service -p CPUWeight','CPUWeight=200','Weight verified')],
      'systemctl set-property applies supported resource settings. The --runtime flag avoids persisting this example across reboot.',
      'Change resource policy through the owning manager.',
      'The virtual service reports CPUWeight=200 after the update.',
      'Does --runtime persist across reboot?','No','Yes','Runtime-only properties disappear after reboot.')),
  section('Monitor resource use','Inspect cgroup membership and compare cumulative counters.',
    card('Membership',tree('lesson.slice','worker.service','PID 420'),[
      run('systemd-cgls','Control group /:\nlesson.slice\n└─lesson-worker.service\n  └─420 sleep','Group tree inspected')],
      'systemd-cgls displays membership. Accounting interfaces expose statistics, which are different from the member list.',
      'Match the same group before comparing measurements.',
      'The worker process appears in its managed service cgroup.',
      'What does systemd-cgls show?','Membership tree','Per-second CPU throughput','Use accounting metrics to measure CPU activity.'),
    card('Counter delta',list('Start|200 ms','Later|350 ms','Delta|150 ms'),[
      run('cat /sys/fs/cgroup/lesson.slice/lesson-worker.service/cpu.stat','usage_usec 200000\nuser_usec 160000\nsystem_usec 40000','First sample read'),
      run('cat /sys/fs/cgroup/lesson.slice/lesson-worker.service/cpu.stat','usage_usec 350000\nuser_usec 280000\nsystem_usec 70000','Second sample read')],
      'cpu.stat includes cumulative microsecond counters. Subtract successive samples to measure CPU time over an interval.',
      'A cumulative counter is not an instantaneous percentage.',
      'Usage increased by 150,000 microseconds, or 150 milliseconds.',
      'What is this usage delta?','150 milliseconds','350 seconds','Subtract 200,000 from 350,000 microseconds.')),
  section('Recap','Check resource membership and a quota without confusing resource views.',
    card('Views vs budgets',tree('Process 420','Namespaces','Cgroup'),[
      run('lsns -t pid -p 420','NS         TYPE NPROCS PID COMMAND\n4026532500 pid       1 420 bash','Namespace view read'),
      run('cat /proc/420/cgroup','0::/lab/lesson','Resource group read')],
      'Namespaces determine which resource views a task sees. Cgroups account for and control workload consumption.',
      'Visibility isolation and resource budgets are separate.',
      'One task has both a PID namespace and a cgroup path.',
      'Which mechanism limits CPU usage?','Cgroups','PID namespaces','A PID namespace changes identifier visibility.'),
    card('Check limits',list('CPU quota|50000','Period|100000','Budget|Half CPU'),[
      run('cat "$LAB_CGROUP/lesson/cpu.max"','50000 100000','CPU quota verified')],
      'A container combines namespace views, resource controllers and other security policies.',
      'Verify the configured policy, not just the runtime name.',
      'Read the actual quota values to establish a workload’s CPU budget.',
      'Is a private namespace proof of a CPU limit?','No','Yes','Check the applicable cgroup policy independently.')),
];

const containers = [
  section('Container basics','Compare the shared kernel and a resource-limited virtual container.',
    card('Image and process',route('Image','Container','Host kernel'),[
      run('docker image ls alpine','REPOSITORY   TAG       IMAGE ID       SIZE\nalpine       3.20      05455a08881e   7.8MB','Local image found')],
      'Images provide filesystem contents and metadata. Containers are running or stopped processes with an isolated view.',
      'An image is not itself a running process.',
      'The prepared lab contains an Alpine image without needing a registry pull.',
      'What runs on the shared kernel?','Container process','Image file','An image supplies files; a container executes a process.'),
    card('Resource control',tree('Host kernel','Namespace view','128 MiB cap'),[
      run('docker run --rm --memory 128m alpine:3.20 uname -s','Linux','Limited test exited')],
      'The container uses the host Linux kernel. Namespaces isolate views while cgroups control resources.',
      'Containers share a kernel; virtual machines boot guest kernels.',
      'The virtual run uses a 128 MiB memory limit and removes the test after exit.',
      'Does this start a guest kernel?','No','Yes','A Linux container executes processes on the host kernel.')),
  section('Docker','Create, start, inspect, stop and remove a virtual lab container.',
    card('Create then start',state('Image','Created','Running'),[
      run('docker create --name lesson-demo nginx:1.27','2cafdfdc1d60','Container created'),
      run('docker start lesson-demo','lesson-demo','Container running')],
      'The CLI requests operations from Docker Engine. Create makes a container without starting it; start launches its process.',
      'Create and start are separate lifecycle operations.',
      'The simulation uses an already-present image and does not contact a daemon.',
      'Is a created container necessarily running?','No','Yes','Docker create does not run the configured process.'),
    card('Inspect and clean',state('Running','Stopped','Removed'),[
      run('docker ps -a --format "{{.Names}} {{.Status}}"','lesson-demo Up 4 seconds','Running state inspected'),
      run('docker stop lesson-demo','lesson-demo','Container stopped'),
      run('docker rm lesson-demo','lesson-demo','Container removed'),
      run('docker ps -a --format "{{.Names}}"','','Removal verified')],
      'Stop asks the engine to stop the process. Remove discards the stopped container and its writable layer.',
      'Verify container state and cleanup separately.',
      'Only the lesson-demo container is managed in this disposable exercise.',
      'Does docker rm normally delete its source image?','No','Yes','Container lifecycle and image lifecycle are separate.')),
  section('Images and Dockerfiles','Inspect a small Dockerfile, build/tag its image and verify it runs.',
    card('Build recipe',route('Dockerfile','Base image','App layer'),[
      run('cat Dockerfile','FROM alpine:3.20\nCOPY hello.sh /usr/local/bin/hello\nCMD ["sh", "/usr/local/bin/hello"]','Recipe inspected'),
      run('docker build -t lesson-web:1 .','[+] Building 1.1s (7/7) FINISHED\n => exporting to image\n => naming to docker.io/library/lesson-web:1','Image built')],
      'A Dockerfile describes image assembly. COPY adds a file from the build context and CMD sets the default executable.',
      'Build a reproducible image from a reviewed context.',
      'The exercise builds a tiny greeting script from a prepared Alpine base.',
      'Which instruction adds the script?','COPY','CMD','CMD specifies the default runtime command.'),
    card('Disposable run',state('Image tag','Run --rm','Image remains'),[
      run('docker run --rm lesson-web:1','Hello from the lab','Container ran and exited'),
      run('docker image ls lesson-web','REPOSITORY   TAG       IMAGE ID       SIZE\nlesson-web   1         3b97e9f148ab   7.8MB','Tagged image retained')],
      'A container receives its own writable layer on top of its image. Removing that container does not remove the image.',
      'Keep durable application changes in the image recipe.',
      'The tag remains visible after the temporary run has finished.',
      'Does --rm delete the image?','No','Yes','It automatically removes the container after exit.')),
  section('Ports and volumes','Map a loopback port and persist virtual data after container removal.',
    card('Local port mapping',route('127.0.0.1:8080','Published port','Container :80'),[
      run('docker volume create lesson-data','lesson-data','Named volume created'),
      run('docker run -d --name lesson-web -p 127.0.0.1:8080:80 nginx:1.27',
        'a0dbca24c910','Local mapping active'),
      run('curl -I http://127.0.0.1:8080/','HTTP/1.1 200 OK\nServer: nginx/1.27','HTTP path verified')],
      'The published port maps a host port to a container port. Binding to loopback targets access from the local machine.',
      'Use a loopback bind when only local access is required.',
      'The virtual request reaches nginx through port 8080 and performs no network I/O.',
      'Which value is the host port?','8080','80','The first number in the mapping is the host port.'),
    card('Persistent storage',state('Named volume','Container removed','Volume retained'),[
      run('docker run --rm -v lesson-data:/data alpine:3.20 touch /data/demo','','Virtual data written'),
      run('docker stop lesson-web','lesson-web','Web container stopped'),
      run('docker rm lesson-web','lesson-web','Web container removed'),
      run('docker volume ls --filter name=lesson-data',
        'DRIVER    VOLUME NAME\nlocal     lesson-data','Named volume retained'),
      run('docker run --rm -v lesson-data:/data alpine:3.20 ls /data','demo','Data retained after removal')],
      'Named volumes have an independent lifecycle. Removing a container does not normally remove its named volume.',
      'Keep persistent data in a mounted volume.',
      'The volume remains after both disposable containers have gone.',
      'What should you inspect after replacing a stateful container?','Named volume and data','Only its PID','The process ID does not prove persistence.')),
  section('Docker Compose','Inspect a Compose configuration and verify the two virtual services.',
    card('Validate config',tree('compose.yaml','web','app'),[
      run('docker compose config --services','web\napp','Services validated'),
      run('docker compose up -d','[+] Running 3/3\n Network lesson_default Created\n Container lesson-app-1 Started\n Container lesson-web-1 Started','Project started')],
      'Compose describes services, networks and volumes. The default project network gives services DNS discovery by service name.',
      'Validate the merged configuration before starting services.',
      'The prepared project contains web and app services.',
      'How can web address app on their project network?','Service name app','Host PID','Container DNS provides service-name resolution on that network.'),
    card('Check health',list('web|Running','app|Healthy','Readiness|Checked'),[
      run('docker compose ps --format "{{.Service}} {{.Status}}"',
        'app Up 10 seconds (healthy)\nweb Up 10 seconds','Service state read'),
      run('docker compose down','[+] Running 3/3\n Container lesson-web-1 Removed\n Container lesson-app-1 Removed\n Network lesson_default Removed','Project cleaned up')],
      'Running does not necessarily mean healthy. Suitable health checks and readiness conditions are required when startup depends on readiness.',
      'Inspect readiness, not only whether a container runs.',
      'An app with a health check reports healthy in the sample output.',
      'Does depends_on alone guarantee application readiness?','No','Yes','Readiness requires a suitable health check and condition.')),
  section('Podman','Inspect rootless status, start a local high-port example and clean up.',
    card('Rootless runtime',route('User CLI','Container runtime','Shared kernel'),[
      run('podman info --format "{{.Host.Security.Rootless}}"','true','Rootless status verified'),
      run('IMAGE=docker.io/library/nginx:1.27','','Prepared image selected'),
      run('podman run --pull=never -d --name demo -p 127.0.0.1:8080:80 "$IMAGE"',
        'cd3f1876d190','Virtual container running')],
      'Podman can operate without a central daemon. In rootless mode it uses user namespaces and ordinary user privileges.',
      'Rootless runtime still requires appropriate permissions.',
      'Use the prepared image without pulling it; bind a high host port to loopback.',
      'Does rootless mean host root privileges?','No','Yes','Rootless operation is constrained by the invoking user and kernel policy.'),
    card('Lifecycle check',state('Rootless demo','Stop','Remove'),[
      run('podman ps --format "{{.Names}} {{.Status}}"','demo Up 10 seconds','Running demo observed'),
      run('podman stop demo','demo','Demo stopped'),
      run('podman rm demo','demo','Demo removed')],
      'Podman supports familiar container lifecycle commands. A stopped container can then be removed.',
      'Keep lifecycle operations scoped to the named lab container.',
      'The simulation stops and removes only demo.',
      'Which command removes the stopped demo?','podman rm','podman stop','Stop ends its running process but leaves the container definition.')),
  section('Recap','Read independent image, container, volume and network inventories.',
    card('Execution inventory',tree('Container engine','Images','Containers'),[
      run('docker image ls --format "{{.Repository}}:{{.Tag}}"','nginx:1.27\nalpine:3.20','Images inventoried'),
      run('docker ps -a --format "{{.Names}} {{.Status}}"','lesson-web Exited (0)','Container state inventoried')],
      'Images define content, while containers represent runtime execution state. Inspect the two inventories separately.',
      'An image reference does not demonstrate a live service.',
      'The image is available, but lesson-web is stopped.',
      'Can the stopped container serve requests?','No','Yes','Its main process is not running.'),
    card('Storage and network',tree('Workload','Named volume','Project network'),[
      run('docker volume ls --format "{{.Name}}"','lesson-data','Volume inventoried'),
      run('docker network ls --format "{{.Name}}"','bridge\nlesson_default','Network inventoried')],
      'The storage and connectivity objects have their own lifecycle. Verify both before declaring a replacement service ready.',
      'Check container data and connectivity independently.',
      'A named volume remains available for a replacement container.',
      'Which resource preserves mounted application data?','Volume','Network','A network provides connectivity, not durable mounted data.')),
];

const automation = [
  section('Why automate?','Review desired state and compare the configuration of two virtual hosts.',
    card('Desired state',tree('Reviewed intent','web-a','web-b'),[
      run('cat site.yml','- hosts: web\n  tasks:\n    - ansible.builtin.file:\n        path: /tmp/lesson-demo\n        state: directory','Desired task inspected')],
      'Manual changes can leave systems inconsistent. A reviewed desired-state definition lets an automation controller apply the same intent repeatedly.',
      'Record and review intended configuration before applying it.',
      'The exercise declares an existing directory as the intended state.',
      'Which approach reduces inconsistent per-host changes?','Shared desired state','Unrecorded manual edits','Unrecorded changes make drift harder to identify.'),
    card('Preview scope',route('Controller','Inventory group','Two hosts'),[
      run('ansible-playbook -i inventory.ini site.yml --list-hosts',
        'playbook: site.yml\n  play #1 (web): web\tTAGS: []\n    pattern: [\'web\']\n    hosts (2):\n      web-a\n      web-b','Target scope verified')],
      'Preview the selected hosts before applying automation. Host patterns and inventory determine the scope.',
      'Check the matched hosts, not just the task content.',
      'The virtual inventory contains exactly the two practice hosts.',
      'Does --list-hosts apply configuration?','No','Yes','It lists target hosts without running the tasks.')),
  section('Bash automation','Validate a maintenance script and inspect its scheduled execution evidence.',
    card('Check script syntax',route('maintenance.sh','bash -n','Syntax OK'),[
      run('bash -n ./maintenance.sh','','Syntax valid'),
      run('bash ./maintenance.sh','directory already present; no change needed','Idempotent result observed')],
      'A maintenance script should verify prerequisites and act only when needed. Bash syntax checking does not test the script’s logic.',
      'Validate syntax, then test the behavior.',
      'The preconfigured directory needs no change, so the simulated script reports success.',
      'Does bash -n execute the script?','No','Yes','It checks syntax without executing commands.'),
    card('Review schedule',list('Timer|Scheduled','Service|Success','Change|None'),[
      run('systemctl list-timers --all','NEXT LEFT LAST PASSED UNIT                  ACTIVATES\n12:00 10min 11:00 50min maintenance.timer maintenance.service','Timer inspected'),
      run('journalctl -u maintenance.service --no-pager',
        'Dec 25 11:00:00 lab maintenance[420]: already present\nDec 25 11:00:00 lab systemd[1]: Finished maintenance.service','Successful run reviewed')],
      'A timer activates a service. Read the service journal to understand the result of each scheduled run.',
      'Review actual execution evidence, not just the timer.',
      'A successful no-change run is a useful maintenance outcome.',
      'What shows the outcome of the script?','Service journal','Timer name only','A timer name does not establish execution success.')),
  section('Ansible basics','Inspect the control environment and perform a virtual module check.',
    card('Controller',route('Control node','Inventory','Managed host'),[
      run('ansible --version','ansible [core 2.17.0]\n  python version = 3.12.3','Virtual controller inspected'),
      run('ansible-inventory -i inventory.ini --graph','@all:\n  |--@ungrouped:\n  |--@web:\n  |  |--web-a\n  |  |--web-b','Inventory graph read')],
      'Ansible normally controls Linux hosts through SSH. Most POSIX modules require Python on the managed host.',
      'Verify the controller, inventory and managed prerequisites.',
      'The practice controller models two documentation hosts without opening SSH.',
      'Does typical Ansible require a persistent host agent?','No','Yes','Most tasks run via SSH and temporary modules.'),
    card('Module response',route('Controller','Ansible ping','Python pong'),[
      run('ansible -i inventory.ini all -m ansible.builtin.ping',
        'web-a | SUCCESS => {"changed": false, "ping": "pong"}\nweb-b | SUCCESS => {"changed": false, "ping": "pong"}','Module checks succeeded')],
      'Ansible ping checks the usable connection and Python execution. It is not an ICMP echo request.',
      'Interpret pong as an Ansible module response.',
      'Both virtual hosts return a structured success result.',
      'What does the module ping verify?','Connection and Python','ICMP routing only','It connects to the host and runs a module.')),
  section('Inventory and ad-hoc commands','Preview the web group and check its virtual hosts.',
    card('Inventory group',tree('web group','web-a','web-b'),[
      run('cat inventory.ini','[web]\nweb-a ansible_host=192.0.2.10\nweb-b ansible_host=192.0.2.11','Inventory read'),
      run('ansible -i inventory.ini web --list-hosts','  hosts (2):\n    web-a\n    web-b','Web targets verified')],
      'Inventory defines hosts and groups. Host patterns determine which managed systems receive a command.',
      'Preview targets before running a group task.',
      'The web group contains only documentation-addressed virtual hosts.',
      'Which pattern selects just these servers?','web','all always','The web pattern only selects members of that group.'),
    card('Ad-hoc check',route('web group','Module fan-out','Per-host results'),[
      run('ansible -i inventory.ini web -m ansible.builtin.ping',
        'web-a | SUCCESS => {"changed": false, "ping": "pong"}\nweb-b | SUCCESS => {"changed": false, "ping": "pong"}','Both host results checked')],
      'An ad-hoc operation runs a module against selected hosts without requiring a saved playbook.',
      'Inspect results for every intended host.',
      'Both targeted hosts report success in the virtual run.',
      'Does one successful host prove the entire group passed?','No','Yes','Review each host result independently.')),
  section('Playbooks','Validate a desired-state play and compare first and repeat runs.',
    card('Review and validate',route('site.yml','Syntax check','Ready to apply'),[
      run('cat site.yml','- hosts: web\n  tasks:\n    - ansible.builtin.file:\n        path: /tmp/lesson-demo\n        state: directory','File task inspected'),
      run('ansible-playbook -i inventory.ini site.yml --syntax-check',
        'playbook: site.yml','Playbook syntax valid')],
      'A playbook describes desired tasks in YAML. State-oriented modules can converge existing resources to the declared state.',
      'Validate reviewed YAML before applying it.',
      'The file task ensures that a directory exists on the virtual hosts.',
      'Does syntax validation prove the task will succeed?','No','Yes','Runtime permissions and host state can still cause failures.'),
    card('Converge twice',state('Absent directory','First run changed','Repeat run ok'),[
      run('ansible-playbook -i inventory.ini site.yml',
        'PLAY RECAP\nweb-a : ok=2 changed=1 unreachable=0 failed=0\nweb-b : ok=2 changed=1 unreachable=0 failed=0','First run changed'),
      run('ansible-playbook -i inventory.ini site.yml',
        'PLAY RECAP\nweb-a : ok=2 changed=0 unreachable=0 failed=0\nweb-b : ok=2 changed=0 unreachable=0 failed=0','Second run converged')],
      'The first run creates missing directories. The repeat run reports no changes because the desired state already holds.',
      'Use repeated runs and recap counters to evaluate convergence.',
      'Both hosts report changed=0 on the repeat run.',
      'What indicates no additional change?','changed=0','failed=1','A failure does not demonstrate convergence.')),
  section('Recap','Verify target scope, check planned changes and prove convergence.',
    card('Scope and plan',route('Inventory','Check mode','Projected result'),[
      run('ansible -i inventory.ini web --list-hosts','  hosts (2):\n    web-a\n    web-b','Scope confirmed'),
      run('ansible-playbook -i inventory.ini site.yml --check',
        'PLAY RECAP\nweb-a : ok=2 changed=0 unreachable=0 failed=0\nweb-b : ok=2 changed=0 unreachable=0 failed=0','Check-mode result read')],
      'Check mode predicts changes where modules support it. It is not proof that everything will succeed or remain unchanged.',
      'Inspect scope and check-mode behavior before application.',
      'The model predicts no change for the already-converged exercise hosts.',
      'Does every module support reliable check mode?','No','Yes','Check-mode support depends on the module and task.'),
    card('Verify each host',list('web-a|No changes','web-b|No changes','Failures|Zero'),[
      run('ansible-playbook -i inventory.ini site.yml',
        'PLAY RECAP\nweb-a : ok=2 changed=0 unreachable=0 failed=0\nweb-b : ok=2 changed=0 unreachable=0 failed=0','All hosts converged')],
      'Compare changed, unreachable and failed counters per managed host. Idempotence means repeated application does not change matching state.',
      'Verify convergence for each intended host.',
      'The virtual run finishes with no changes or failures on either host.',
      'Which result supports convergence?','Zero changes and failures','A failed host with zero changes','A failed host may never reach the desired state.')),
];

const topics = { namespaces, cgroups, containers, automation };

function commandsFor(s) {
  return s.cards.flatMap(c => c.commands);
}

function transcript(c) {
  return c.commands.flatMap(({ command, out }) =>
    ['$ ' + command, ...out.split('\n').filter(Boolean)]);
}

function makeParts(id, sections) {
  return course(id === 'namespaces' ? 'Inspect and isolate resource views on a virtual host.' :
    id === 'cgroups' ? 'Inspect, assign and verify cgroup v2 resource policies.' :
    id === 'containers' ? 'Explore container images, lifecycle and persistent resources.' :
      'Build repeatable desired-state workflows with scripts and Ansible.', sections.length*8,
  sections.map((s,i) => step(s.title,s.goal,
    s.cards.map((c,j) => part(id+'-'+(i+1)+'-'+(j+1),c.label,c.label,c.visual,transcript(c),
      c.explanation,c.key,c.example,c.prompt,c.answer,c.alternative,c.hint)),
    s.cards.map(c => quiz(c.prompt,c.answer,c.alternative,c.key))
  )));
}

// Each topic dispatches to an isolated virtual state model.
function makeLab(id, number) {
  const s=topics[id]?.[number-1];
  if (!s) throw new RangeError('Unknown '+id+' lab step '+number);
  if (id === 'namespaces') return namespaceLab(number, s);
  if (id === 'containers') return containerLab(number, s);
  const checks=commandsFor(s);
  if (id === 'cgroups') return createCgroupsLab(number, s.goal, checks);
  if (id === 'automation') return createAutomationLab(number, s.goal, checks);
  throw new RangeError('Unknown virtual isolation model');
}

export const PARTS=Object.fromEntries(Object.entries(topics).map(([id,sections])=>[id,makeParts(id,sections)]));
export const LABS=Object.fromEntries(Object.keys(topics).map(id=>[id,number=>makeLab(id,number)]));

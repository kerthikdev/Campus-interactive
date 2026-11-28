import { isolationLesson, object as n, boundary } from './_isolation-lesson.js';

const p=(id,label,x,y,desc)=>n(id,'proc',label,x,y,desc);
const f=(id,label,x,y,desc)=>n(id,'file',label,x,y,desc,'schedule');
const d=(id,label,x,y,desc)=>n(id,'dir',label,x,y,desc);
const g=(id,label,x,y,desc)=>n(id,'gateway',label,x,y,desc,'portDoor');
const m=(id,label,x,y,desc,fill=.5)=>[...n(id,'monitor',label,x,y,desc,'storageGauge'),fill];
const sh=p('s','Lab shell',0,8,'An authorized shell in a disposable Linux VM.');
const group=d('g','Lab group',121,8,'The resource control group for the illustrated workload.');
const task=p('p','Worker',248,8,'A lab process in the selected group.');
const kernel=n('k','kernel','Linux',0,8,'The Linux kernel applies and accounts for controller policy.');
const zone=boundary('group','LAB GROUP',[1.45,3.8]);
const cgroups=isolationLesson('cgroups','Follow process membership, limits and accounting in the Linux cgroup hierarchy.',[
 {
  body:'Cgroups organize processes and account for or control their use of resources. Controllers can distribute capacity or enforce limits under the hierarchy.',
  takeaway:'Choose a policy for a workload group. A limit can affect every process in that group.',
  objects:[kernel,group,task,p('b','Peer worker',248,99,'A second process competing for resources.'),m('u','Resource meter',121,107,'Shows schematic demand or use measured for a group.')],zones:[zone],
  beats:[['Compete','Two workloads can contend for the same host resources.','p k','resource request',null,{show:'k p b'}],['Group','Put related workload processes under a group policy.','p g','membership',null,{show:'g p b'}],['Limit','The kernel enforces configured controller limits.','k g p','limit policy'],['Measure','Inspect the current group of the lab shell.','g u','accounting','cat /proc/self/cgroup',{show:'k g p u'}]],
 },
 {
  body:'Cgroup v2 uses a unified hierarchy. Legacy v1 can mount different controller hierarchies. Inspect the mount type before using interface filenames.',
  takeaway:'On v2, cgroup.controllers lists controllers available to enable for children. Enable them in cgroup.subtree_control only in an appropriately delegated hierarchy.',
  objects:[sh,d('r','Root group',115,-65,'The root of the v2 cgroup filesystem.'),d('a','Parent group',240,-65,'The delegated parent that can distribute controllers to children.'),d('b','Child group',240,63,'A child cgroup receiving the enabled controllers.'),f('f','Controller set',115,63,'Counters and files available for resource controllers.')],
  beats:[['Version','Check whether /sys/fs/cgroup is mounted as cgroup2 or uses a legacy layout.','s r','mount type','findmnt -T /sys/fs/cgroup -o FSTYPE,TARGET'],['Tree','On v2, groups are directories in one rooted tree.','r a b','hierarchy'],['Availability','Read the controllers offered at the root.','r f','available controllers','cat /sys/fs/cgroup/cgroup.controllers'],['Enable','In a delegated group, enabling a controller in subtree_control distributes it to children.','f a b','enable for children'],['Placement','For domain controllers, a non-root parent distributing resources must have no internal processes. The root is exempt.','a b','leaf workloads',null,{show:'r a b f'}]],
 },
 {
  body:'In an authorized delegated cgroup v2 subtree, create a child directory and put a verified lab PID in its cgroup.procs. The write moves the process subject to delegation and permission rules.',
  takeaway:'Use a disposable VM and a delegated subtree. On systemd hosts, prefer systemd properties for groups it manages.',
  objects:[sh,d('a','Delegated parent',118,-54,'A subtree explicitly delegated to the lab user.'),group,task,f('f','cgroup.procs',248,104,'Reading shows member process IDs. Writing one moves that process.')],
  beats:[['Locate','Check the shell’s current group. The examples assume LAB_CGROUP already points to an authorized delegated v2 parent.','s a','current membership','cat /proc/self/cgroup'],['Create','Create an empty lab leaf under the delegated parent.','a g','create child','mkdir -- "$LAB_CGROUP/lesson"'],['Identify','Identify the disposable worker PID and set LAB_PID only after confirming it.','s p','verified PID','ps -o pid,comm -p "$LAB_PID"'],['Assign','Write the verified PID to the leaf’s membership file.','p f g','move PID',"printf '%s\\n' \"$LAB_PID\" > \"$LAB_CGROUP/lesson/cgroup.procs\""],['Verify','Read the membership file and confirm the intended lab worker is listed.','g f','member list','cat "$LAB_CGROUP/lesson/cgroup.procs"',{show:'g p f'}]],
 },
 {
  body:'cpu.weight sets relative CPU share among competing siblings. cpu.max describes bandwidth with quota and period in microseconds, or max for no quota.',
  takeaway:'A weight has an effect under contention. A quota can throttle even when other groups are idle.',
  objects:[group,p('a','Group A',0,-64,'A CPU workload competing for time.'),p('b','Group B',0,82,'A sibling workload sharing the same CPU capacity.'),g('q','Quota gate',248,8,'Throttles the group after it consumes its CPU budget.'),f('f','CPU stats',248,105,'CPU usage and throttling statistics for the cgroup.')],
  beats:[['Contend','Start with runnable workloads competing for CPU time.','a g','CPU demand',null,{show:'a b g'}],['Weight','A larger weight can give a larger relative share while siblings contend.','b g','relative share','cat "$LAB_CGROUP/lesson/cpu.weight"',{show:'a b g'}],['Quota','Read quota and period. For example, 50000 100000 allows 50 ms of CPU time per 100 ms.','g q','quota / period','cat "$LAB_CGROUP/lesson/cpu.max"'],['Throttle','If the budget is consumed, work waits for the next period.','g q','budget exhausted',null,{kind:'fail',selected:'q',badge:'Throttled'}],['Measure','Compare CPU statistics across intervals to see throttling increase.','q f','throttle counter','cat "$LAB_CGROUP/lesson/cpu.stat"']],
 },
 {
  body:'memory.high causes reclaim and throttling under pressure without directly invoking the OOM killer. If memory.max is reached and reclaim cannot keep usage under it, the cgroup can encounter OOM.',
  takeaway:'Tight limits can kill processes. Test only on disposable workloads and inspect memory.events.',
  objects:[task,group,m('a','Memory usage',0,-66,'Schematic usage approaching the high boundary.',.65),m('b','Memory max',0,75,'Schematic usage at the hard limit.',.95),f('f','Memory events',249,120,'Counters include high, max, oom and oom_kill.')],
  beats:[['Usage','Read current memory usage for the lab group.','g a','usage bytes','cat "$LAB_CGROUP/lesson/memory.current"'],['High','Crossing memory.high can cause direct reclaim and slow allocation.','a g p','reclaim pressure','cat "$LAB_CGROUP/lesson/memory.high"'],['Maximum','At the hard maximum, allocations may trigger reclaim and then OOM.','g b','hard limit','cat "$LAB_CGROUP/lesson/memory.max"'],['OOM','If a worker is killed, the process stops. This is an illustration of one possible outcome.','b p','OOM kill',null,{kind:'fail',scene:{states:{p:'down'}}}],['Events','Compare counters to distinguish high pressure from an actual OOM kill.','g f','event counters','cat "$LAB_CGROUP/lesson/memory.events"']],
 },
 {
  body:'io.max allows device-specific bandwidth and IOPS limits in cgroup v2. io.weight expresses a relative preference, whose effective behavior depends on the I/O controller and device setup.',
  takeaway:'Identify the correct block device and measure activity over time before tuning.',
  objects:[p('p','Worker',0,7,'A process issuing I/O requests.'),d('q','I/O queue',117,7,'Requests waiting at the controller.'),g('l','Device limit',232,7,'A gate modeling the configured device bandwidth or IOPS ceiling.'),n('d','hw','Block device',342,7,'The device identified by its major and minor number.','disk'),f('s','I/O stats',232,100,'Per-device counters such as read and write bytes.')],
  beats:[['Queue','Requests arrive from the group’s workload.','p q','I/O request'],['Identify','Find the device number before interpreting a configured limit.','q d','device ID','lsblk -o NAME,MAJ:MIN'],['Cap','Review the per-device limit. Requests above the modeled ceiling wait.','q l d','bounded I/O','cat "$LAB_CGROUP/lesson/io.max"'],['Weight','Consult io.weight for relative allocation where the device and controller support it.','p q l','relative weight','cat "$LAB_CGROUP/lesson/io.weight"'],['Stats','Compare per-device counters over an interval.','d s','read/write counters','cat "$LAB_CGROUP/lesson/io.stat"']],
 },
 {
  body:'The pids controller counts kernel tasks, including threads. pids.max rejects fork or clone when the new task would exceed a limit in the hierarchy.',
  takeaway:'Inspect pids.current and pids.events before changing a limit. Avoid testing with an uncontrolled fork loop.',
  objects:[sh,group,task,g('l','Task gate',121,105,'Checks the effective hierarchical task limit.'),p('c','Child task',248,105,'A proposed new task that may be rejected.'),f('f','PIDs events',0,105,'Counts times creation failed because of the controller limit.')],
  beats:[['Count','Read the current task count.','g s','current tasks','cat "$LAB_CGROUP/lesson/pids.current"'],['Limit','Read the configured ceiling for the group.','g l','task limit','cat "$LAB_CGROUP/lesson/pids.max"'],['Below limit','A task can be created when controller capacity remains and other checks allow it.','p l c','fork allowed'],['At limit','A new fork or clone is refused when it would exceed the limit. Existing tasks keep running.','p l','fork refused',null,{show:'g p l',kind:'fail',selected:'l',badge:'Refused'}],['Event','Read the controller’s failure counter.','l f','limit event','cat "$LAB_CGROUP/lesson/pids.events"']],
 },
 {
  theory:'m04/p14/s1',
  body:'Systemd uses slices to group units, scopes to track externally started processes and services to run managed workloads. Resource properties configure their cgroups.',
  takeaway:'Use systemd properties for systemd-owned units. A tight memory limit can kill the workload, so use a disposable Linux VM.',
  objects:[sh,d('l','Lab slice',116,-50,'Organizes the transient lab units.'),p('u','Transient service',243,-50,'Systemd launches and tracks this service process.'),p('c','Transient scope',243,73,'Systemd tracks the processes started by its caller.'),f('f','Unit properties',116,73,'Shows the unit’s placement and configured controls.')],
  beats:[['Slice','Group workloads in a named slice.','s l','slice selection'],['Service','Start a short lab service with CPUWeight in the named slice.','s l u','managed service','sudo systemd-run --unit=lesson-worker --slice=lesson.slice --property=CPUWeight=100 /usr/bin/sleep 60'],['Scope','Contrast a scope. Its caller starts the program while systemd tracks it.','s l c','tracked scope','sudo systemd-run --scope --slice=lesson.slice /usr/bin/sleep 5'],['Inspect','Read the service’s cgroup location while it is active.','u f','unit properties','systemctl show lesson-worker.service -p ControlGroup -p CPUWeight'],['Tree','Check the slice and its active units in the tree.','l u','active units','systemd-cgls',{show:'s l u f'}]],
 },
 {
  theory:'m04/p14/s2',
  body:'systemd-cgls shows membership; systemd-cgtop shows activity where supported by accounting. Controller files expose counters directly.',
  takeaway:'Distinguish instantaneous usage from cumulative counters. Compare the same scope over time.',
  objects:[sh,group,task,m('u','CPU activity',121,-88,'Schematic interval CPU usage.',.55),m('m','Memory usage',248,-88,'Schematic current memory usage.',.65),f('f','Stat files',121,115,'A group’s cumulative controller statistics and current gauges.')],
  beats:[['Tree','Inspect the group and its processes.','g p','membership','systemd-cgls'],['Live','Read an activity view on a systemd host.','g u','interval activity','systemd-cgtop'],['CPU','Compare cumulative cpu.stat counters between samples.','f u','CPU delta','cat "$LAB_CGROUP/lesson/cpu.stat"',{selected:'u',scene:{storageMotion:{u:'fill'}}}],['Memory','Read current usage rather than treating an event count as bytes.','g m','current bytes','cat "$LAB_CGROUP/lesson/memory.current"',{selected:'m',scene:{storageMotion:{m:'fill'}}}],['Compare','Interpret changes alongside the workload and controller policy.','f s','compare samples',null,{show:'s g p f u m'}]],
 },
 {
  body:'Namespaces decide which resource view a task sees. Cgroups account for and constrain its consumption across related workloads.',
  takeaway:'A container combines these mechanisms. Isolation, resource budgets and permission checks solve different problems.',
  objects:[kernel,task,group,g('n','Namespace view',121,-87,'The process’s private view of a selected system resource.'),m('u','Usage meter',248,108,'Schematic resource accounting.',.6)],
  beats:[['View','A task uses its configured namespace view.','p n','resource view'],['Budget','Its cgroup sets resource policy.','g p','resource budget'],['Account','The kernel accounts for resource use in the hierarchy.','k g u','usage counters'],['Combine','The container runtime sets up the views and limits around the same workload.','k g p','container setup',null,{show:'k g p n u'}]],
 },
]);
export default {cgroups};

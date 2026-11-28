import { isolationLesson, object as n, boundary } from './_isolation-lesson.js';

const p = (id, label, x, y, desc) => n(id,'proc',label,x,y,desc);
const f = (id, label, x, y, desc) => n(id,'file',label,x,y,desc);
const g = (id, label, x, y, desc, shape = 'filter') => n(id,'gateway',label,x,y,desc,shape);
const host = n('h','server','Host',0,-75,'The Linux host provides the shared kernel.');
const shell = p('s','Lab shell',0,18,'The shell on an authorized disposable Linux VM.');
const right = boundary('private','PRIVATE VIEW',[1.35,3.95]);
const namespaces = isolationLesson('namespaces','Follow a Linux process through private views of shared kernel resources.',[
  {
    body:'A namespace gives its members a private view of a particular resource. Processes can share one type of namespace and differ in another.',
    takeaway:'Namespaces are one isolation mechanism. A complete security design also needs appropriate privileges, resource controls and policy.',
    objects:[host,p('a','Process A',122,-49,'A process attached to the first resource view.'),p('b','Process B',122,64,'A process attached to a second view.'),g('x','View A',242,-49,'Resources visible in the first namespace.'),g('y','View B',242,64,'Resources visible in the second namespace.')],
    zones:[right],
    beats:[
      ['Host','Start with two processes on the same Linux host.','h a','process'],
      ['First view','Process A looks up a resource in its own view.','a x','resource lookup',null,{show:'h a x'}],
      ['Second view','Process B can see a separate instance of that resource.','b y','separate lookup',null,{show:'h a b x y'}],
      ['Compare','Compare namespace membership without modifying the system.','h b','namespace list','lsns',{show:'h a b x y',selected:'b'}],
    ],
  },
  {
    body:'The /proc/PID/ns entries expose namespace handles. Matching device and inode numbers for the same namespace type identify the same namespace.',
    takeaway:'lsns reports what it can see through procfs. Permissions and PID visibility can restrict that inventory.',
    objects:[shell,p('a','Shell process',113,-55,'The process identified by the shell’s $$ expansion.'),p('b','Peer process',113,72,'Another process used for a membership comparison.'),f('x','Namespace ID',240,-55,'Kernel namespace handle shared by the example processes.'),f('y','Other ID',240,72,'A different handle of the same namespace type.')],
    beats:[
      ['List','List visible namespaces and their types.','s a','list namespaces','lsns'],
      ['Find handles','List the namespace handles for the shell process.','s a x','procfs handles','ls -l /proc/$$/ns'],
      ['Read identity','Read the shell’s mount namespace link.','a x','mount handle','readlink /proc/$$/ns/mnt'],
      ['Shared','In this example both processes point to the same mount namespace.','b x','same handle',null,{show:'a b x'}],
      ['Separate','A different handle of the same type means a different namespace.','b y','different handle',null,{show:'a b x y'}],
    ],
  },
  {
    body:'The same task can have one PID in its own PID namespace and another in an ancestor. The first task created inside has PID 1 there.',
    takeaway:'A new PID namespace applies to children, so spawn a child. Mount a matching procfs so tools show the private process list.',
    objects:[shell,p('p','Child process',137,20,'One kernel task with identities relative to two PID namespaces.'),f('o','Outer PID',270,-52,'The parent namespace sees this task under its outer PID.'),f('i','PID 1',270,64,'The first task is PID 1 inside its new PID namespace.'),g('m','Private procfs',137,128,'A procfs mounted from the new PID namespace.')],
    beats:[
      ['Prepare','Use a disposable VM and privileges allowed by local policy.','s p','prepare child'],
      ['Fork','Create a child in the new PID namespace and mount a fresh procfs.','s p m','fork + mount','sudo unshare --pid --fork --mount-proc bash'],
      ['Outside','The ancestor namespace can still see that task under an outer number.','p o','ancestor identity'],
      ['Inside','The same task is PID 1 inside the namespace in this example.','p i','local PID',null,{show:'p o i'}],
      ['Inspect','Inside the new shell, use ps against its private /proc.','m i','visible tasks','ps -o pid,ppid,comm',{show:'p m i'}],
    ],
  },
  {
    body:'Mount namespaces isolate mount tables. Shared propagation can still carry mount events between peer mount points.',
    takeaway:'Inspect propagation and make a lab mount tree private before testing isolation.',
    objects:[host,shell,g('a','Private tree',126,15,'The copied mount tree after propagation is made private.'),f('b','Lab mount',253,15,'A tmpfs mounted only in the new lab mount namespace.'),g('c','Original tree',126,128,'The original mount table, outside the private example.')],
    beats:[
      ['Inspect','Read propagation flags in the current tree.','s c','propagation','findmnt -o TARGET,PROPAGATION'],
      ['Unshare','Open a mount namespace with private propagation in the VM.','s a','private tree','sudo unshare --mount --propagation private bash'],
      ['Mount','Use a prepared, empty /mnt/ns-lab inside the private shell.','a b','tmpfs mount','mount -t tmpfs tmpfs /mnt/ns-lab'],
      ['Compare','The new mount is visible inside. With private propagation the outside tree stays unchanged.','a b','inside only',null,{show:'a b c',selected:'b'}],
      ['Verify','Inside the lab shell, find the exact mount point. Run the same lookup outside to compare.','b s','mount entry','findmnt --mountpoint /mnt/ns-lab',{show:'s a b c'}],
    ],
  },
  {
    body:'A network namespace has its own devices, routes and protocol stack. A veth pair supplies two connected endpoints, one in each namespace in this lab.',
    takeaway:'Use two disposable namespace names and documentation addresses. These changes require network administration privileges.',
    objects:[shell,g('a','Net lab A',105,-64,'An isolated network stack named lab-a.'),g('b','Net lab B',105,70,'An isolated network stack named lab-b.'),g('l','veth-a',235,-64,'The endpoint in lab-a. Address 192.0.2.1/30.','netCard'),g('r','veth-b',235,70,'The peer endpoint in lab-b. Address 192.0.2.2/30.','netCard')],
    beats:[
      ['Create','Create two fresh named namespaces on the disposable VM.','s a b','two stacks','sudo ip netns add lab-a\nsudo ip netns add lab-b'],
      ['Connect','Create the veth pair and move one end into each namespace.','a l r b','veth pair','sudo ip link add veth-a netns lab-a type veth peer name veth-b netns lab-b'],
      ['Address','Assign two addresses on the same documentation subnet.','a l r','IPv4 addresses','sudo ip -n lab-a addr add 192.0.2.1/30 dev veth-a\nsudo ip -n lab-b addr add 192.0.2.2/30 dev veth-b',{show:'a b l r'}],
      ['Bring up','Enable both endpoints. Loopback can be enabled separately when needed.','b r l','link up','sudo ip -n lab-a link set veth-a up\nsudo ip -n lab-b link set veth-b up',{show:'a b l r'}],
      ['Echo','Send one echo request from A to its peer. Observe the result in the lab.','a l r b','echo request','sudo ip netns exec lab-a ping -c 1 192.0.2.2'],
      ['Reply','An allowed echo reply returns over the same pair.','b r l a','echo reply',null,{kind:'response'}],
    ],
  },
  {
    body:'A UTS namespace isolates the hostname and NIS domain name. An IPC namespace isolates System V IPC objects and POSIX message queues.',
    takeaway:'Changing a private hostname does not rename the original host. Other networking and IPC mechanisms have separate rules.',
    objects:[host,shell,g('u','UTS view',125,-55,'The UTS view holds the namespace-specific hostname.'),f('n','Private name',250,-55,'A lab hostname visible to the new namespace.'),g('i','IPC view',125,71,'A separate IPC namespace with its own System V objects and POSIX queues.'),f('q','Message queue',250,71,'An IPC object in the isolated view.')],
    beats:[
      ['Before','Read the original hostname.','h s','original name','hostname'],
      ['Isolate','Start a shell with a distinct UTS and IPC namespace.','s u i','new views','sudo unshare --uts --ipc bash'],
      ['Rename','Set this UTS namespace’s hostname inside the lab shell.','u n','ns-lab','hostname ns-lab',{show:'h u n'}],
      ['IPC','Inspect the System V message queues visible in the new IPC namespace.','i q','queue inventory','ipcs -q'],
      ['Outside','The original shell still reads its original hostname.','h s','unchanged name','hostname',{show:'h s n'}],
    ],
  },
  {
    body:'User namespaces map a range of inside UIDs and GIDs to outside identities. Mapping the caller to UID 0 inside does not make it host root.',
    takeaway:'Some distributions or site policies restrict unprivileged user namespaces. Keep the example in an authorized disposable VM.',
    objects:[shell,f('o','Outer user',124,-55,'The invoking unprivileged user in the parent namespace.'),g('m','UID map',124,61,'Maps inside numeric identities to the parent namespace.'),p('i','Inside root',249,61,'UID 0 in the new user namespace, mapped to the original unprivileged caller.')],
    zones:[right],
    beats:[
      ['Outer UID','Read the invoking user’s numeric ID.','s o','outside UID','id -u'],
      ['Create','Create a user namespace and map the caller to root inside it.','s m i','map caller','unshare --user --map-root-user bash'],
      ['Inside UID','Read the effective ID in the new shell. The example maps it to 0.','i m','inside UID','id -u'],
      ['Read map','Inspect the three fields: inside start, parent start and range length.','m i','mapping ranges','cat /proc/self/uid_map',{show:'o m i'}],
      ['Outside unchanged','The mapped user remains unprivileged outside. Capability checks still depend on what namespace owns the resource.','m o','parent identity',null,{show:'o m i'}],
    ],
  },
  {
    body:'unshare creates selected namespaces for a process or its children. nsenter runs a program in namespaces associated with a specific target or handle.',
    takeaway:'Check the target PID and namespace type before entering it. Most operations require privileges in the relevant owning user namespace.',
    objects:[shell,p('t','Target shell',127,-59,'A verified lab process whose namespace is the intended target.'),g('u','Private UTS',249,-59,'The target’s UTS namespace.'),p('j','Joining command',127,75,'A command launched into the selected namespace.')],
    beats:[
      ['Create','Start an isolated shell with its own UTS view.','s t u','create view','sudo unshare --uts bash'],
      ['Find target','Read the new shell’s PID from inside it.','t s','target PID',"printf '%s\\n' \"$$\""],
      ['Inspect','Verify the target and its namespace from a second lab terminal. Replace PID with the verified number.','s t','verify PID','lsns -p PID'],
      ['Enter','Launch hostname in just that UTS namespace from the second terminal.','s j u','join UTS','sudo nsenter --target PID --uts hostname'],
      ['Confirm','Check that the command saw the target’s UTS view. The calling terminal itself remains outside.','u j','namespace result',null,{show:'s j u',kind:'response'}],
    ],
  },
  {
    body:'A container can combine PID, mount, network, UTS, IPC and user namespaces. Cgroup namespaces virtualize the cgroup view, and time namespaces can offset selected clocks.',
    takeaway:'A namespace controls a view. Limits on CPU, memory and other resources are configured separately through cgroups.',
    objects:[host,p('p','Container task',127,20,'A process using multiple private resource views.'),g('a','PID view',249,-55,'Private PID numbering.'),g('b','Mount view',249,20,'Private mount table.'),g('c','Network view',249,99,'Private networking.'),f('d','Other views',127,125,'UTS, IPC, user, cgroup and time views when configured.')],
    beats:[
      ['Process','Start with the shared kernel and a container process.','h p','shared kernel'],
      ['IDs and mounts','PID and mount namespace membership can differ from the host.','p a b','private process views',null,{show:'h p a b'}],
      ['Network','The process can also use a separate network stack.','p c','private stack',null,{show:'h p a b c'}],
      ['Inventory','Inspect the selected process’s namespace handles, including cgroup and time when available.','p d','namespace inventory','ls -l /proc/PID/ns',{show:'h p a b c d'}],
    ],
  },
]);
export default { namespaces };

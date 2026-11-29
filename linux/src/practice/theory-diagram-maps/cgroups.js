const pages = {
  "cgroups/masterclass/overview": ["Organize workloads by resources","Group processes and apply resource policy to the group.","proc|Workload processes","dir|Cgroup","monitor|Resource policy"],
  "cgroups/masterclass/objectives": ["Measure and control resources","Inspect CPU, memory and I/O usage before deciding how to constrain a workload.","hw|CPU and memory","disk|Block I/O","monitor|Usage and limits"],
  "cgroups/masterclass/chapter-1": ["Limit interference between workloads","Apply resource controls per group so a busy workload consumes resources within its policy.","proc|Busy workload","dir|Workload cgroup","monitor|Resource control"],
  "cgroups/masterclass/chapter-2": ["Distinguish resources from visibility","A namespace changes what the workload sees. A cgroup measures or controls resources.","container|Workload","auth|Namespace view","monitor|Cgroup controls"],
  "cgroups/masterclass/chapter-3": ["Compare hierarchy models","Version 1 can use separate controller hierarchies. Version 2 has a unified hierarchy.","dir|v1 hierarchies","dir|v2 unified tree"],
  "cgroups/masterclass/chapter-4": ["Attach a process to a group","The kernel exposes cgroup membership and controller files in a hierarchy.","proc|Process","dir|Cgroup tree","file|Controller files"],
  "cgroups/masterclass/chapter-5": ["Compare quota and weight","cpu.max controls bandwidth, while cpu.weight affects relative shares among sibling groups.","file|cpu.max","file|cpu.weight","monitor|Throttling evidence"],
  "cgroups/masterclass/chapter-6": ["Read memory limits and events","Compare memory.current with memory.high, memory.max and memory.events.","monitor|memory.current","file|High and max","log|memory.events"],
  "cgroups/masterclass/chapter-7": ["Control block-device I/O","Inspect I/O statistics and the group policy for a specific device.","disk|Block device","file|io.max","monitor|io.stat"],
  "cgroups/masterclass/chapter-8": ["Limit tasks in a group","pids.max limits task creation when the group reaches the configured maximum.","proc|Existing tasks","file|pids.max","auth|Creation denied at limit"],
  "cgroups/masterclass/chapter-9": ["Control CPU and NUMA placement","Cpuset settings constrain which CPUs and memory nodes a group can use.","dir|Cgroup","hw|Allowed CPUs","hw|Allowed NUMA nodes"],
  "cgroups/masterclass/chapter-10": ["Inspect extra cgroup controls","The freezer and pressure metrics provide separate controls and evidence.","dir|Cgroup","file|cgroup.freeze","monitor|Pressure metrics"],
  "cgroups/masterclass/chapter-11": ["Follow a unit to its cgroup","systemd maps units to groups in a hierarchy of slices and applies resource settings.","service|systemd unit","dir|Parent slice","file|Unit controls"],
  "cgroups/masterclass/chapter-12": ["Set and verify a lab limit","Apply a systemd resource setting and inspect the matching cgroup evidence in the lab.","service|Lab unit","shell|systemctl set-property","monitor|Observed control"],
  "cgroups/masterclass/chapter-13": ["Trace Docker run limits","Docker passes configured resource limits to the runtime’s cgroup controls.","shell|Docker options","container|Container","dir|Container cgroup"],
  "cgroups/masterclass/chapter-14": ["Compare requests and limits in Kubernetes","The scheduler uses requests for placement. The runtime applies resource constraints for containers.","file|Pod resources","server|Scheduler","dir|Runtime cgroup"],
  "cgroups/masterclass/chapter-15": ["Separate EC2 capacity from cgroup limits","Compare guest capacity and workload-level controls before attributing a performance issue.","server|EC2 guest","dir|Workload cgroup","monitor|Host and group metrics"],
  "cgroups/masterclass/chapter-16": ["Read group health counters","Compare CPU, memory and I/O counter changes for the same workload.","file|cpu.stat","file|memory.events","file|io.stat"],
  "cgroups/masterclass/chapter-17": ["Find which controller constrained the app","Compare the reported symptom with the group’s limit and events.","service|Affected app","file|Configured limits","log|Controller events"],
  "cgroups/masterclass/chapter-18": ["Verify a lab resource policy","Compare controller readings before applying a limit, during load and afterward.","monitor|Baseline","proc|Lab workload","monitor|Observed limit"],
  "cgroups/masterclass/chapter-19": ["Review group control concepts","Review hierarchy, controllers and observations before answering the questions.","dir|Hierarchy","file|Controller settings","monitor|Usage evidence"],
  "cgroups/masterclass/chapter-20": ["Select a cgroup inspection tool","Use systemd tools and controller files to inspect the intended workload.","shell|systemd-cgls","shell|systemd-cgtop","file|Controller files"],
  "cgroups/masterclass/chapter-21": ["Verify resource isolation for the app","Separate application workloads into controlled groups, then check the limits under load.","service|Application units","dir|Workload groups","monitor|Load verification"],
  "cgroups/overview": ["Apply policies to the workload group","A cgroup tracks resource use and applies limits for its member tasks.","proc|Member tasks","dir|Cgroup membership","file|Limits and counters"],
};

export const cgroupsDiagrams = Object.fromEntries(Object.entries(pages).map(([route, [title, caption, ...nodes]]) =>
  [route, { title, caption, nodes }]));

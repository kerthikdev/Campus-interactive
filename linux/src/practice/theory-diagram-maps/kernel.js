const chapters = [
  ['Place the kernel between apps and hardware', 'Applications request kernel services, and the kernel manages access to hardware resources.', 'proc|Applications', 'kernel|Linux kernel', 'hw|Hardware'],
  ['Cross the privilege boundary', 'User programs request privileged operations through the kernel interface.', 'shell|Bash', 'proc|System call', 'kernel|Kernel space'],
  ['Identify the running kernel release', 'uname -r prints the release of the currently running kernel.', 'shell|uname -r', 'kernel|Running kernel', 'file|Release string'],
  ['Inspect a system call', 'strace reports calls a process makes and the return values it receives.', 'proc|Application', 'kernel|System call handler', 'shell|strace|Call and result'],
  ['Inspect and manage loadable modules', 'List loaded modules and use modprobe to resolve dependencies when loading a module.', 'shell|lsmod', 'file|Module dependencies', 'kernel|Loaded modules'],
  ['Distinguish runtime settings from persisted configuration', 'Use sysctl to inspect running parameters and configuration files for settings that should be reapplied.', 'shell|sysctl', 'kernel|Runtime value', 'file|sysctl.d configuration'],
  ['Schedule runnable tasks', 'The scheduler selects runnable tasks to execute on available CPUs.', 'proc|Runnable tasks', 'kernel|Scheduler', 'hw|CPU cores'],
  ['Inspect memory allocation and pressure', 'Compare physical memory, reclaimable cache and swap to understand memory pressure.', 'hw|RAM', 'kernel|Reclaimable cache', 'disk|Swap area'],
  ['Separate isolation from resource control', 'Namespaces change what a workload sees. Cgroups account for and control its resources.', 'container|Workload', 'auth|Namespace view', 'monitor|Cgroup resources'],
  ['Follow I/O to storage', 'The kernel serves filesystem requests through its filesystem and storage layers.', 'proc|Application', 'kernel|VFS', 'file|Filesystem', 'disk|Block device'],
  ['Trace input through the networking stack', 'The network interface and kernel protocol stack deliver traffic to a matching socket.', 'hw|Network interface', 'kernel|Protocol stack', 'proc|Socket consumer'],
  ['Verify a kernel after patching', 'Compare installed kernel packages with the release running after the reboot.', 'pkg|Installed kernel', 'file|Boot selection', 'shell|uname -r'],
  ['See registered security modules', 'Read the kernel security interface to identify which Linux security modules are active.', 'kernel|Security hooks', 'file|/sys/kernel/security/lsm', 'auth|Registered modules'],
  ['Combine kernel logs and traces', 'Use the kernel journal for historical messages and tracing for live observations.', 'kernel|Kernel events', 'log|journalctl -k -b', 'monitor|Trace data'],
  ['Collect evidence after a kernel incident', 'Record the panic or fault evidence and check the running kernel and recent changes.', 'log|Panic evidence', 'kernel|Kernel release', 'file|Recent changes'],
  ['Check the guest driver on EC2', 'Inspect the ENA driver and interface evidence when verifying guest networking.', 'server|EC2 guest', 'kernel|ENA driver', 'hw|Network interface'],
  ['Compare kernel state in a lab', 'Capture the running state before an exercise and compare it after the change.', 'kernel|Baseline state', 'shell|Lab inspection', 'file|Observed changes'],
  ['Review kernel responsibilities', 'Review system calls, resource management and loadable components before the questions.', 'proc|System calls', 'hw|Resources', 'kernel|Loadable modules'],
  ['Choose a kernel command by task', 'Use uname for releases, lsmod for loaded modules and sysctl for settings.', 'shell|uname', 'shell|lsmod', 'shell|sysctl'],
  ['Roll out and verify a kernel change', 'Stage the proposed change and verify the running state and health of the EC2 host.', 'file|Repository change', 'pkg|Staged kernel', 'server|EC2 host', 'monitor|Verification'],
];
const notes = {
  overview: ['Connect kernel tools to what they inspect', 'Distinguish the running release, loaded code and tunable settings.', 'kernel|Release', 'file|Loaded modules', 'monitor|Runtime settings'],
  uname: ['Read the current release', 'Use uname -r to verify which kernel has actually booted.', 'kernel|Booted release', 'shell|uname -r'],
  lsmod: ['Read the loaded module list', 'lsmod summarizes loaded modules, sizes and use counts.', 'kernel|Loaded modules', 'shell|lsmod', 'file|Module rows'],
  modprobe: ['Resolve dependencies before loading', 'modprobe uses the module dependency information when loading a requested module.', 'shell|modprobe', 'file|Dependency metadata', 'kernel|Requested module'],
  sysctl: ['Read a runtime parameter', 'sysctl queries running kernel tunables exposed by the proc filesystem.', 'file|/proc/sys', 'shell|sysctl', 'kernel|Parameter value'],
  recap: ['Inspect before changing kernel state', 'Record the release, check loaded modules and confirm relevant runtime parameters.', 'shell|Verify release', 'kernel|Check modules', 'file|Confirm tunables'],
};

export const kernelDiagrams = Object.fromEntries([
  ['kernel/masterclass/overview', ['The kernel’s role', 'The kernel mediates requests for CPU, memory, storage and networking.', 'proc|User processes', 'kernel|Resource management', 'hw|Physical resources']],
  ['kernel/masterclass/objectives', ['Observe, configure and verify the kernel', 'The course moves from kernel architecture to runtime inspection and production changes.', 'kernel|Architecture', 'shell|Runtime inspection', 'monitor|Production verification']],
  ...chapters.map((entry, i) => ['kernel/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['kernel/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

// Tasks exercised against the actual browser shell. Each goal pairs a task
// with a technique hint, a reference command and an optional output fragment.
const sampleFile = { files: { '/home/alex/release.txt': 'release ready\n' } };

export const shellTasks = {
  namespaces: {
    title: 'Compare process and network namespace handles',
    scenario: 'Compare prepared namespace symlinks from two processes on the same training host. The folders reproduce their /proc namespace entries.',
    fixtures: { links: {
      '/home/alex/host/ns/pid': 'pid:[4026531836]',
      '/home/alex/host/ns/net': 'net:[4026531969]',
      '/home/alex/workload/ns/pid': 'pid:[4026532451]',
      '/home/alex/workload/ns/net': 'net:[4026531969]',
    } },
    goals: [
      ['Read the host process’s PID namespace handle.', 'Use readlink to read the symlink target as reported.', 'readlink host/ns/pid', 'pid:[4026531836]'],
      ['Read the workload process’s PID namespace handle.', 'Look at the same type of link under workload.', 'readlink workload/ns/pid', 'pid:[4026532451]'],
      ['Compare the network handles for both processes.', 'Read both net links. Compare the numeric identifiers.', 'readlink host/ns/net && readlink workload/ns/net', 'net:[4026531969]\nnet:[4026531969]'],
    ],
    output: 'The PID namespace IDs differ, while both network namespace IDs are 4026531969.',
    why: 'Namespace membership is independent for each resource type. The shared network namespace handle does not change because the PID namespace handles differ.',
  },
  cgroups: {
    title: 'Read a cgroup v2 memory limit',
    scenario: 'Inspect prepared copies of the memory controller files for a training worker. These are snapshots, so the values stay constant.',
    fixtures: { files: {
      '/home/alex/cgroup/memory.current': '125829120\n',
      '/home/alex/cgroup/memory.max': '134217728\n',
      '/home/alex/cgroup/memory.events': 'low 0\nhigh 0\nmax 0\noom 0\noom_kill 0\n',
    } },
    goals: [
      ['Read the current memory charge in bytes.', 'Read the memory.current file.', 'cat cgroup/memory.current', '125829120'],
      ['Read the hard limit in bytes.', 'Read memory.max and compare the values.', 'cat cgroup/memory.max', '134217728'],
      ['Find the OOM kill counter in the events file.', 'Use a line-start pattern so you select the counter by name.', "grep '^oom_kill ' cgroup/memory.events", 'oom_kill 0'],
    ],
    output: 'The current usage is 120 MiB, the hard limit is 128 MiB, and this sample records zero OOM kills.',
    why: 'Current usage, a configured limit and a cumulative event count describe different things. Inspect their changes across samples before concluding that the workload is healthy.',
  },
  groups: {
    title: 'Audit a user’s primary and supplementary groups',
    scenario: 'Find why the training account appears in the administrative group inventory.',
    goals: [
      ['Inspect the group IDs and names associated with alex.', 'Use id with the account name.', 'id alex', '27(sudo)'],
      ['Read the sudo group entry.', 'Query the group database for the single entry.', 'getent group sudo', 'sudo:x:27:alex'],
    ],
    output: 'The sample shows alex as the primary group and sudo as a supplementary group.',
    why: 'The group record shows configured membership. In a real system, an existing process can still have old supplementary groups until a new session starts.',
  },
  processes: {
    title: 'Identify the parent of a running service',
    scenario: 'A read-only inventory asks who started the sample SSH daemon and whether the daemon appears in a process snapshot.',
    goals: [
      ['List system processes with PID, parent PID, state and command.', 'Select the columns with ps -o and include all processes with -e.', 'ps -eo pid,ppid,stat,comm', 'PPID'],
      ['Filter the process snapshot for the SSH daemon.', 'Pipe the same process snapshot to grep.', 'ps -eo pid,ppid,stat,comm | grep sshd', '812   1'],
    ],
    output: 'The virtual snapshot identifies sshd with PID 812 and parent PID 1.',
    why: 'A parent PID identifies the current parent at the time of the snapshot. Use the command and PID together when comparing later observations.',
  },
  packages: {
    title: 'Compare installed and candidate versions on Debian-family Linux',
    scenario: 'Review the training host’s Bash package before proposing an upgrade.',
    goals: [
      ['Inspect the installed package record.', 'Use the dpkg list action for bash.', 'dpkg -l bash', 'ii  bash'],
      ['Compare installed and candidate versions.', 'Use apt-cache policy on the same package.', 'apt-cache policy bash', 'Candidate:'],
    ],
    output: 'The sample host reports the same installed and candidate version.',
    why: 'The local APT metadata informs candidate selection. Debian-family tools differ from the RPM and DNF tooling used on other distributions.',
  },
  disks: {
    title: 'Inventory disks without changing them',
    scenario: 'A data-disk ticket asks for the current device hierarchy and root mount source.',
    goals: [
      ['List the block device hierarchy.', 'Use lsblk to see disks, partitions and mount points.', 'lsblk', '/'],
      ['Confirm the device behind /.', 'Inspect the root mount with findmnt.', 'findmnt /', '/dev/sda1'],
    ],
    output: 'The sample root filesystem is mounted from /dev/sda1. The root disk is /dev/sda.',
    why: 'Correlate disk and mount data before selecting a target. Check ownership and existing filesystem signatures before making any storage change.',
  },
  networking: {
    title: 'Inventory addresses, routes and listeners',
    scenario: 'Collect a baseline from the virtual machine before diagnosing a connection problem.',
    goals: [
      ['List interface addresses.', 'Use the ip address view and distinguish loopback from the main interface.', 'ip addr', '127.0.0.1'],
      ['Find the default route.', 'Read the route table and locate its default entry.', 'ip route', 'default via'],
      ['Inspect listening TCP sockets numerically.', 'Use ss with listening, TCP and numeric flags.', 'ss -ltn', ':22'],
    ],
    output: 'The sample shows a loopback interface, a default route and an SSH listener on TCP port 22.',
    why: 'An address, a route and a listener provide different pieces of evidence. A local listener alone does not show that a remote client can reach it.',
  },
  logs: {
    title: 'Scope logs by unit and priority',
    scenario: 'Review the training machine’s recent SSH startup messages and check for recorded errors.',
    goals: [
      ['Read the last five available SSH unit entries.', 'Scope journalctl to the unit and bound the number of lines.', 'journalctl -u ssh.service -n 5', 'Started ssh.service'],
      ['Show recent error-or-higher-priority entries across units.', 'Give journalctl the err priority and limit the returned entries.', 'journalctl -p err -n 5', 'No entries'],
    ],
    output: 'The fixture contains an SSH startup message and no matching error entries.',
    why: 'A priority filter and a unit filter answer different questions. To narrow the search further, combine filters and choose the relevant time window.',
  },
  webserver: {
    title: 'Check a local HTTP response',
    scenario: 'Run a smoke test for the virtual local web service. Browser shell requests stay inside the simulator.',
    goals: [
      ['Request only response headers from the local service.', 'Use curl’s HEAD option and the local HTTP URL.', 'curl -I http://localhost', '200 OK'],
      ['Fetch the response body.', 'Make a normal GET request with curl’s progress meter suppressed.', 'curl -s http://localhost', 'OK'],
    ],
    output: 'The sample endpoint returns HTTP 200 and the body OK.',
    why: 'Headers and body test different aspects of the endpoint. A basic local response does not verify reverse proxying, HTTPS or external access.',
  },
  basics: {
    title: 'Identify the running kernel',
    scenario: 'An asset ticket needs the running kernel release, distribution name and effective user ID.',
    why: 'A distribution packages the kernel with user-space software. The shell runs as a user-space process under an account.',
    goals: [
      ['Read the running kernel release.', 'Ask uname for the release field.', 'uname -r', '6.8.0'],
      ['Read the installed distribution metadata.', 'The os-release file describes the distribution.', 'cat /etc/os-release', 'NAME="Ubuntu"'],
      ['Identify your effective numeric user ID.', 'Ask id to print only the user ID.', 'id -u', '1000'],
    ],
    output: 'The sample host shows Ubuntu with a 6.8.0 kernel release. The final command prints 1000.',
  },
  commands: {
    title: 'Orient yourself in an unfamiliar shell',
    scenario: 'A coworker asks for the current directory and its hidden configuration files.',
    goals: [
      ['Print the current directory.', 'Ask the shell for its working directory.', 'pwd', '/home/alex'],
      ['List ordinary entries.', 'Compare this view with the next command.', 'ls', 'notes.txt'],
      ['List hidden entries as well.', 'The all-files flag includes names starting with a dot.', 'ls -a', '.bashrc'],
    ],
    output: 'The last listing includes .bashrc. The current directory remains /home/alex.',
    why: 'Listing a directory does not navigate to it. A plain ls skips dot-prefixed names.',
  },
  files: {
    title: 'Create an isolated release handoff',
    scenario: 'Copy a release marker into a handoff folder and verify the copy while leaving the source in place.',
    fixtures: sampleFile,
    goals: [
      ['Create the handoff directory.', 'Use mkdir to create handoff.', 'mkdir handoff'],
      ['Copy the release marker into the directory.', 'Pass the source before the destination.', 'cp release.txt handoff/release.txt'],
      ['Read the original and the copy together.', 'Pass two paths to cat in the order you want them read.', 'cat release.txt handoff/release.txt', 'release ready\nrelease ready'],
    ],
    output: 'The terminal prints release ready twice.',
    why: 'Copying creates another file. Reading both paths independently verifies that the original is still present.',
  },
  users: {
    title: 'Inspect a login account',
    scenario: 'A ticket asks you to identify the effective user and look up the corresponding account.',
    goals: [
      ['Print the effective user name.', 'Use whoami to see the active identity.', 'whoami', 'alex'],
      ['Print the effective numeric user ID.', 'Choose the user field from id.', 'id -u', '1000'],
      ['Inspect the account entry for alex.', 'Query the passwd database for the named account.', 'getent passwd alex', '/home/alex:/bin/bash'],
    ],
    output: 'The sample account has UID 1000, home /home/alex and login shell /bin/bash.',
    why: 'Process identity and account records are related but answer different questions. getent follows the system’s configured name-service sources on Linux.',
  },
  permissions: {
    title: 'Make a private handoff file',
    scenario: 'A scratch release marker must be readable and writable by its owner only.',
    fixtures: sampleFile,
    goals: [
      ['Inspect the starting octal permissions.', 'GNU stat can show just the octal mode using its format option.', 'stat -c %a release.txt', '644'],
      ['Set the requested permissions.', 'Use octal 600 to keep owner read and write only.', 'chmod 600 release.txt'],
      ['Confirm the new symbolic permissions.', 'Use the long listing for this one file.', 'ls -l release.txt', '-rw-------'],
    ],
    output: 'The final line starts with -rw-------.',
    why: 'Octal 6 combines read and write for the owner. Both group and other permission sets are zero.',
  },
  services: {
    title: 'Check startup policy and live service state',
    scenario: 'The SSH service is part of a training inventory. Check its boot policy and current state without changing it.',
    goals: [
      ['Check whether ssh.service is enabled.', 'Use the systemctl query for enablement.', 'systemctl is-enabled ssh.service', 'enabled'],
      ['Check whether ssh.service is active now.', 'Use the separate systemctl query for active state.', 'systemctl is-active ssh.service', 'active'],
    ],
    output: 'The virtual unit is enabled and active.',
    why: 'Enablement and activity describe different things. Unit names vary by distribution. The sample shell uses ssh.service.',
  },
  filesystems: {
    title: 'Measure filesystem capacity and inode use',
    scenario: 'A maintenance ticket asks for the filesystem at the root mount, its space and its inode usage.',
    goals: [
      ['Identify the filesystem and source for the root mount.', 'Use findmnt with the root path.', 'findmnt /', 'ext4'],
      ['Review block usage in human-readable units.', 'Use df with the human-readable flag.', 'df -h /', 'Use%'],
      ['Review inode usage for the root filesystem.', 'Use the inode flag in df.', 'df -i /', 'IUse%'],
    ],
    output: 'The root mount is ext4. Compare Use% in the block report with IUse% in the inode report.',
    why: 'The two percentages have different denominators. Investigate whether blocks or inodes are exhausted before choosing a remedy.',
  },
  monitoring: {
    title: 'Collect a load and memory baseline',
    scenario: 'A teammate reports slow responses. Capture metrics from the same virtual host before suggesting a change.',
    goals: [
      ['Read the load averages.', 'Use uptime for the one-, five- and fifteen-minute values.', 'uptime', 'load average:'],
      ['Read memory availability.', 'Use the human-readable memory report and locate the available column.', 'free -h', 'available'],
      ['Read root filesystem block usage.', 'Use df for a filesystem capacity check.', 'df -h /', 'Use%'],
    ],
    output: 'The terminal reports load averages, memory availability and filesystem usage in separate readings.',
    why: 'A single load average does not identify the cause. Correlate several readings with the workload and observe them over time.',
  },
  kernel: {
    title: 'Record the running kernel and architecture',
    scenario: 'A vendor requests the system name, running kernel release and machine architecture for a support ticket.',
    goals: [
      ['Report the kernel name.', 'Use the kernel name flag for uname.', 'uname -s', 'Linux'],
      ['Report the running release.', 'Use the kernel release flag for uname.', 'uname -r', '6.8.0'],
      ['Report the machine hardware name.', 'Use the machine flag for uname.', 'uname -m', 'x86_64'],
    ],
    output: 'The virtual host reports Linux, a 6.8.0 release and x86_64.',
    why: 'Record each field separately. uname -r reports what is running, while a package inventory can list kernels that are only installed.',
  },
  backup: {
    title: 'Archive a release marker and restore it separately',
    scenario: 'Create an archive from a training source, inspect its inventory and prove a scratch restore.',
    fixtures: sampleFile,
    goals: [
      ['Archive release.txt in release.tar.', 'Use tar to create a named archive.', 'tar -cf release.tar release.txt'],
      ['List the archive before restoring.', 'Use the list operation instead of extract.', 'tar -tf release.tar', 'release.txt'],
      ['Make an empty scratch restore directory.', 'Create restore before using it as an extraction target.', 'mkdir restore'],
      ['Extract the archive into restore.', 'Use tar -C to change the extraction directory.', 'tar -xf release.tar -C restore'],
      ['Read the original and restored marker.', 'Use cat on both paths to compare this small text fixture.', 'cat release.txt restore/release.txt', 'release ready\nrelease ready'],
    ],
    output: 'The original and restored copies both contain release ready.',
    why: 'A successful listing does not prove restoration. Restore away from the source, then compare content or use checksums for a larger dataset.',
  },
  env: {
    title: 'Export a variable to the process environment',
    scenario: 'A training script needs a harmless scope variable. Inspect the existing environment and add LAB_SCOPE.',
    goals: [
      ['Read the current PATH.', 'printenv can query one variable by name.', 'printenv PATH', '/usr/bin'],
      ['Export LAB_SCOPE with the value training.', 'Use an assignment with export.', 'export LAB_SCOPE=training'],
      ['Confirm that LAB_SCOPE is exported.', 'Query the same variable using printenv.', 'printenv LAB_SCOPE', 'training'],
    ],
    output: 'The final command prints training.',
    why: 'Export makes a shell variable available to processes launched from this shell. It does not update unrelated sessions.',
  },
};

// References: namespaces(7), pid_namespaces(7), and the kernel cgroup v2 guide.
const namespaces = [
  ['basics', 'single-choice', 'Which namespace gives a process its own hostname view?', ['UTS', 'IPC', 'PID', 'Mount'], 0, 'The UTS namespace isolates the hostname and NIS domain name.'],
  ['basics', 'single-choice', 'Which namespace controls the process’s view of mount points?', ['Network', 'Mount', 'Time', 'User'], 1, 'Mount namespace membership determines the mount list a process sees.'],
  ['core', 'command-output', 'These links were read from two processes on the same host. What can you conclude?', ['Both share a PID namespace.', 'Both share a mount namespace.', 'Both share a network namespace.', 'Both share a user namespace.'], 2, 'Matching network handles identify the same network namespace in this snapshot.', 'Example output from readlink\nprocess A: net:[4026531969]\nprocess B: net:[4026531969]'],
  ['core', 'single-choice', 'A process is PID 1 in its own namespace. An operator checks the same process from the parent namespace. What can the operator see?', ['A different PID', 'Only the same PID', 'Only a thread count', 'No process entry'], 0, 'A process can have a different PID in each ancestor namespace in which it is visible.'],
  ['advanced', 'single-choice', 'Which interface refers to the PID namespace that will apply to future children?', ['/proc/PID/ns/pid', '/proc/PID/ns/pid_for_children', '/proc/PID/ns/user', '/proc/PID/ns/cgroup'], 1, 'The pid_for_children link identifies the PID namespace for future children. The pid link describes current membership.'],
  ['advanced', 'multi-select', 'Which can keep a namespace alive after its last process exits?', ['An open namespace file descriptor', 'A bind mount of its namespace file', 'A terminal echo of its inode number', 'A copy of its ID in a text file'], [0, 1], 'An open descriptor or a bind mount retains a reference to the namespace object. Merely recording the inode number does not.'],
];
const cgroups = [
  ['basics', 'single-choice', 'Which interface groups processes to account for and constrain resource use?', ['cgroups', 'Shell aliases', 'Mount tables', 'Login profiles'], 0, 'Control groups organize processes into a hierarchy for resource accounting and control.'],
  ['basics', 'single-choice', 'Which cgroup v2 file lists process IDs in a group?', ['cgroup.controllers', 'cgroup.procs', 'cgroup.events', 'cgroup.type'], 1, 'Reading cgroup.procs lists the PIDs in that cgroup.'],
  ['core', 'command-output', 'Which hard memory limit is configured in this sample?', ['64 MiB', '256 MiB', '120 MiB', '128 MiB'], 3, 'memory.max uses bytes for numeric limits. Divide 134217728 by 1048576 to get 128 MiB.', 'Example output\n$ cat memory.max\n134217728'],
  ['core', 'command-output', 'Ignoring burst configuration, what aggregate CPU time does this limit permit per period?', ['Half of one CPU’s time', 'One full CPU’s time', 'Two full CPUs’ time', 'A fixed CPU affinity'], 0, 'The first value is quota and the second is period, both in microseconds. This quota is half of the stated period.', 'Example output\n$ cat cpu.max\n50000 100000'],
  ['advanced', 'single-choice', 'A memory.events counter rises at a parent but its matching memory.events.local counter does not. Where should you investigate next?', ['A descendant cgroup', 'A different namespace ID', 'A shell startup file', 'An unrelated mount table'], 0, 'With default mount behavior, memory.events is hierarchical. memory.events.local records events local to the cgroup.'],
  ['advanced', 'single-choice', 'Can a child recover capacity by setting memory.max to max while its parent imposes a lower limit?', ['Yes, for all controllers.', 'Yes, for new processes.', 'No, the parent limit applies.', 'No, CPU affinity applies.'], 2, 'The child remains subject to limits in its ancestor hierarchy. max removes the local limit only.'],
];
export const isolationQuiz = Object.entries({ namespaces, cgroups }).map(([topic, rows]) => ({
  topic,
  questions: rows.map(([level, type, q, options, answer, why, code], index) => ({
    id: topic + '-' + (index + 1), level, type, q, options, answer, why, ...(code && { code }),
  })),
}));

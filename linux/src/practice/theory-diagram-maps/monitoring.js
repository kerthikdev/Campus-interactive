const chapters = [
  ['From metrics to diagnosis', 'A measurement tells you where to look. Compare related evidence before identifying a cause.', 'server|Linux host', 'monitor|Resource metrics', 'log|Diagnostic evidence'],
  ['Compare load with CPU evidence', 'Use the uptime averages for context and sample CPU activity to see what is busy.', 'shell|uptime|1, 5, 15 min', 'hw|Logical CPUs', 'shell|mpstat|CPU activity'],
  ['Separate available RAM from swap activity', 'Check available memory with free and sample swap traffic with vmstat.', 'shell|free -h', 'hw|Available RAM', 'disk|Swap', 'shell|vmstat|si and so'],
  ['Find what filled a filesystem', 'Use df for filesystem capacity, df -i for inodes and du to locate large paths.', 'shell|df -h', 'file|df -i|Inodes', 'dir|du|Large paths'],
  ['Identify slow device I/O', 'Use iostat extended samples to compare request latency, queue depth and throughput.', 'proc|Application requests', 'disk|Block device', 'shell|iostat -xz|Device samples'],
  ['From process list to live activity', 'Use ps to identify a process and top to watch how its resource use changes.', 'shell|ps aux', 'proc|Process ID', 'shell|top|Live samples'],
  ['Inspect links and sockets', 'Use interface counters for link evidence and ss to inspect sockets.', 'shell|ip -s link', 'hw|Interface counters', 'shell|ss|Sockets'],
  ['Check the service and its journal', 'Check the nginx unit state and use the journal to find related errors.', 'shell|systemctl status', 'service|nginx', 'log|journalctl -u nginx'],
  ['Look back with sar', 'The sysstat collector must have recorded samples before sar can show the earlier incident.', 'service|sysstat collector', 'file|Saved samples', 'shell|sar|Historical report'],
  ['Read kernel views', 'The /proc and /sys filesystems expose process, kernel and device information.', 'kernel|Linux kernel', 'dir|/proc|Processes and stats', 'dir|/sys|Devices and attributes'],
  ['Scrape, store and visualize', 'Prometheus scrapes node exporter metrics. Grafana queries Prometheus for dashboard panels.', 'server|Linux server', 'service|Node exporter', 'db|Prometheus', 'monitor|Grafana'],
  ['Collect guest metrics on EC2', 'The CloudWatch agent can publish guest metrics such as memory use to CloudWatch.', 'server|EC2 instance', 'service|CloudWatch agent', 'monitor|CloudWatch metrics'],
  ['Turn a rule into a notification', 'Prometheus evaluates the alert rule. Alertmanager groups and routes firing alerts.', 'monitor|Metric samples', 'file|Alert rule', 'service|Alertmanager', 'user|On-call team'],
  ['Investigate an incident with evidence', 'Start from the reported symptom, narrow the resource affected, then verify recovery.', 'monitor|Reported symptom', 'shell|Inspect resources', 'log|Correlate events', 'monitor|Verify recovery'],
  ['Relate dashboard signals', 'Compare CPU, memory, disk and network panels for the same interval.', 'hw|CPU and RAM', 'disk|Disk', 'server|Network', 'monitor|Dashboard interval'],
  ['Collect observations during a lab', 'Observe a baseline, run a controlled exercise, and compare the resulting measurements.', 'monitor|Baseline', 'proc|Lab workload', 'file|Recorded observations'],
  ['Review the evidence categories', 'Compare resource, process and service evidence before tackling the review questions.', 'monitor|Resources', 'proc|Processes', 'service|Services'],
  ['Choose a tool by signal', 'Use the command reference to pick a tool that reports the signal you need.', 'shell|free|Memory', 'shell|iostat|Block I/O', 'shell|ss|Sockets'],
  ['Connect monitored hosts to response', 'The capstone follows application traffic, host measurements, dashboards and alerts.', 'user|Application users', 'server|EC2 Linux hosts', 'db|Metrics storage', 'monitor|Dashboard and alerts'],
];

const notes = {
  overview: ['Start from a host symptom', 'Use multiple tools to narrow a host bottleneck to a resource and process.', 'monitor|Host symptom', 'hw|Resource check', 'proc|Process evidence'],
  'uptime-load': ['Read the three load averages', 'Compare the three running and uninterruptible task averages with the host’s CPU capacity.', 'shell|uptime', 'monitor|Load|1, 5, 15 min', 'hw|CPU capacity'],
  free: ['Read available memory', 'Use available RAM to estimate room for new applications without swapping.', 'shell|free -h', 'hw|Free RAM|Unused now', 'monitor|Available RAM|Estimate'],
  vmstat: ['Sample activity over time', 'Compare runnable tasks, swap traffic and CPU fields in successive vmstat samples.', 'shell|vmstat', 'proc|Runnable tasks', 'disk|Swap traffic', 'hw|CPU fields'],
  iostat: ['Check I/O delay per device', 'Compare extended device statistics across samples before attributing a slowdown.', 'shell|iostat', 'disk|Device sample', 'monitor|Request latency|await'],
  'top-htop': ['Find the busy process', 'Sort a live process view by the resource you are investigating.', 'shell|top or htop', 'proc|Process rows', 'monitor|CPU or memory sort'],
  recap: ['Capture, compare and verify', 'Use several measurements to locate pressure, then retest after a change.', 'monitor|Initial measurements', 'proc|Likely bottleneck', 'monitor|Follow-up measurements'],
};

export const monitoringDiagrams = Object.fromEntries([
  ['monitoring/masterclass/overview', ['A Linux monitoring stack', 'Local tools and collectors turn observations into diagnostics and alerts.', 'server|Linux hosts', 'service|Collectors', 'monitor|Dashboards', 'log|Alert history']],
  ['monitoring/masterclass/objectives', ['Skills across the monitoring workflow', 'Measure resources, inspect services, review history and respond to alerts.', 'hw|Measure resources', 'service|Inspect services', 'file|Review history', 'monitor|Respond to alerts']],
  ...chapters.map((entry, i) => ['monitoring/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['monitoring/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

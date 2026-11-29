// Fictional ticket evidence for concepts outside the live browser shell.
const cases = {
  lvm: [
    ['snapshot-pressure', 'Read a snapshot capacity warning', 'Identify the snapshot before scheduling a backup.', 'origin=lvapp|snapshot=preupdate data_percent=93.0', 'snapshot=', 'A classic snapshot needs space for changed blocks. Verify snapshot capacity before relying on it.'],
  ],
  ssh: [
    ['host-identity', 'Confirm a host key through inventory', 'Compare the source of an approved fingerprint with an SSH prompt.', 'observed=training-fingerprint-A|approved=training-fingerprint-A source=console', 'source=console', 'Verify the host fingerprint by a trusted independent path before accepting the key.'],
    ['public-private', 'Select the public key for handoff', 'Choose which key file belongs in an administrator handoff.', 'id_ed25519 class=private keep=local|id_ed25519.pub class=public share=approved', 'class=public', 'Share the public key. Protect the private key and retain it under the account’s control.'],
    ['transfer-destination', 'Verify a remote copy destination', 'A copy ticket specifies a scratch destination. Check where the training transfer wrote the file.', 'local=report.txt size=200|remote=/srv/training/report.txt size=200', 'remote=', 'Verify the destination path and file integrity independently. The source remains after a successful copy.'],
    ['effective-policy', 'Review SSH settings before a reload', 'A test VM change awaits approval. Check whether root login is enabled in the effective policy sample.', 'pubkeyauthentication yes|permitrootlogin no|passwordauthentication no', 'permitrootlogin', 'Validate the effective configuration and test approved key access in a separate session before relying on a tightened policy.'],
  ],
  scripting: [
    ['arguments', 'Check whether a path stayed one argument', 'A script received a path containing spaces. Review its argument log.', 'argc=1|argv1=/tmp/training report.txt', 'argc=', 'Double quoting a parameter expansion preserves its value as one argument in this context.'],
    ['branch', 'Review a script failure branch', 'Find the branch selected by a failed prerequisite check.', 'test_exit=1|branch=reject|action=none', 'branch=', 'In a shell conditional, a nonzero test status selects the failure branch.'],
    ['pipeline', 'Diagnose a masked pipeline failure', 'Review individual pipeline statuses after a script reported success.', 'first_stage_exit=2|last_stage_exit=0|pipeline_exit=0', 'first_stage_exit=', 'With pipefail disabled, the pipeline status comes from its last command, so an earlier failure can be hidden.'],
  ],
  security: [
    ['sudo-scope', 'Match a role to a narrow sudo policy', 'Review the scope of a prepared privilege rule for an operator.', 'role=report-operator|allowed=/usr/bin/systemctl status report.service', 'allowed=', 'Review command and argument matching when granting sudo access. Verify the effective policy for the intended user.'],
    ['mac-state', 'Distinguish policy mode from file access', 'A denial happened with mandatory access controls active.', 'owner=report|selinux=enforcing|audit=AVC denied', 'selinux=', 'SELinux enforcing mode applies the policy. Unix file ownership is additional evidence, not an override.'],
    ['apparmor-profile', 'Identify the affected AppArmor profile', 'Select the profile from a prepared denial record.', 'apparmor=DENIED profile=training-report|operation=open access=read', 'profile=', 'Start with the profile, operation and resource named by the denial. Keep the correction scoped.'],
    ['change-log', 'Verify a security change window', 'Find the confirmation that the approved login still worked after a change.', 'precheck=console available|postcheck=approved key login passed', 'postcheck=', 'Keep an independent recovery path and record a successful verification from a fresh session.'],
  ],
  firewall: [
    ['zone-selection', 'Match a firewall zone to its interface', 'Identify which zone applies to the training interface in the change ticket.', 'public interfaces=eth0|internal interfaces=eth1', 'interfaces=eth1', 'Zone association matters when inspecting a firewalld policy. Look at the interface and the zone together.'],
    ['policy-review', 'Identify a missing persistent service rule', 'A service works in the current boot. Find the saved service list before approving a reload.', 'runtime=ssh,https|permanent=ssh', 'permanent=', 'Runtime and permanent firewalld configuration can differ. Confirm what will load before changing a training host.'],
    ['test-matrix', 'Check both sides of a firewall test', 'An approved change has separate allowed and denied observations.', 'approved-client=reachable|outside-test-client=blocked', 'outside-test-client=', 'Validate both typical permitted traffic and a controlled blocked case using owned test clients.'],
  ],
  boot: [
    ['firmware-stage', 'Identify the sample firmware mode', 'Find the firmware mode before reviewing the boot loader.', 'firmware=UEFI|loader=GRUB|systemd=not checked', 'firmware=', 'The firmware launches a boot loader. The boot loader selects a kernel and any initramfs before normal user space.'],
    ['root-identifier', 'Compare early boot root identifiers', 'Spot the mismatch behind a training initramfs failure.', 'requested_root=UUID=sample-a|available_root=UUID=sample-b', 'available_root=', 'The early boot environment must locate the intended root filesystem. Compare the configured identifier with the actual inventory.'],
    ['boot-target', 'Separate default target from rescue state', 'Compare the configured boot target with the current recovery state.', 'default=multi-user.target|recovery=rescue.target', 'default=', 'The default target is persistent configuration. A recovery target can be active during a specific boot.'],
  ],
  kernel: [
    ['running-release', 'Confirm which kernel booted', 'Find the running release after the package installation.', 'installed=6.8.0-47-generic|running=6.8.0-45-generic', 'running=', 'The running release can differ from the newest installed package until a successful reboot into that version.'],
    ['module-inventory', 'Distinguish available and loaded modules', 'A driver exists on disk. Check the training inventory for loaded state.', 'available=training_driver|loaded=no', 'loaded=', 'The presence of a module file does not show whether it was loaded. Features built into a kernel need not appear in a loaded-module list.'],
    ['runtime-parameter', 'Read current and saved parameter values', 'Compare a live kernel setting with a saved configuration sample.', 'runtime_vm_swappiness=40|saved_vm_swappiness=20', 'runtime_', 'A runtime setting can differ from configuration loaded during boot. Check both layers during a change.'],
    ['rollback-kernel', 'Validate a known-good boot', 'Review the result of a test rollback instead of trusting a boot-menu label.', 'expected_release=6.8.0-45-generic|observed_release=6.8.0-45-generic|service_check=passed', 'service_check=', 'Confirm both the running kernel and the services relevant to the rollback.'],
  ],
  swap: [
    ['active-swap', 'Confirm swap is active', 'A training file exists on disk. Find runtime evidence of activation.', 'file=/swapfile present=yes|active=none', 'active=', 'The existence of a file does not make it active swap. Confirm activation before counting it as available.'],
    ['swap-pressure', 'Distinguish allocated swap from paging activity', 'Review two memory observations before diagnosing ongoing thrashing.', 'allocated_swap=512MiB|paging_in=0 paging_out=0 interval=1s', 'paging_', 'Allocated swap can remain nonzero even when no pages move during a sample. Observe several intervals.'],
    ['swap-priority', 'Compare configured swap priorities', 'Identify the preferred active training swap area.', 'device=/dev/training1 priority=100|device=/swapfile priority=10', 'priority=100', 'With distinct priorities, Linux prefers higher-priority swap areas. Priorities are separate from allocated capacity.'],
    ['swap-persistence', 'Compare active and saved swap state', 'Identify the saved swap entry after checking runtime state.', 'runtime=/swapfile|saved_entry=none', 'saved_entry=', 'Activation now does not guarantee activation at boot. Verify persistent configuration separately.'],
  ],
  backup: [
    ['archive-index', 'Check an archive inventory before extraction', 'Confirm that the training archive contains the expected report.', 'member=reports/january.csv|member=reports/february.csv', 'february.csv', 'Inspection identifies members. Verify restored contents separately in a scratch directory.'],
    ['dry-run-review', 'Review a proposed deletion in a sync plan', 'A dry-run summary shows a file would be deleted from the destination.', 'copy=report.csv|delete=old-report.csv destination_only=yes', 'delete=', 'Review proposed deletions before applying a synchronization. Keep recovery copies and use an isolated destination for a rehearsal.'],
    ['restore-validation', 'Compare source and restored checksum labels', 'Two prepared checksum records were captured after restoration.', 'source=sample-checksum-A|restored=sample-checksum-B', 'restored=', 'A checksum mismatch means this validation did not prove an identical restore. Preserve the source and investigate.'],
  ],
  text: [
    ['csv-fields', 'Extract one field from a simple report', 'Locate the delimiter and the error-status row.', 'service,status|reporter,failed|worker,active', 'reporter,', 'Field tools can split simple delimiter-separated input. Quoted CSV fields can require a CSV-aware parser.'],
    ['anchored-filter', 'Separate an exact status from a longer word', 'Select the explicit ERROR marker in a case report.', 'ERROR upload failed|ERRORLESS mode enabled|INFO healthy', 'ERROR ', 'Trailing space in an exact marker separates ERROR from longer strings in this sample.'],
    ['line-count', 'Distinguish records from a report header', 'Identify the header before deciding which records to count.', 'name,role|alex,editor|sam,reader', 'name,role', 'A raw line count includes the header. Decide whether the report asks for records or all lines.'],
    ['preview-rewrite', 'Compare old and proposed text', 'A review ticket includes the proposed result of a text replacement.', 'original=listen localhost:8000|proposed=listen localhost:8080', 'proposed=', 'Preview a rewrite and verify the exact changed span before editing a file in place.'],
  ],
  env: [
    ['child-export', 'Check which variable reached the child', 'Review a prepared child process environment.', 'shell_only=LOCAL_VALUE|child_export=REPORT_PATH', 'child_export=', 'Export passes a variable to subsequently started child processes.'],
    ['login-path', 'Diagnose a PATH difference between jobs', 'Find the PATH seen by the scheduled job.', 'interactive=/usr/local/bin:/usr/bin:/bin|scheduled=/usr/bin:/bin', 'scheduled=', 'A scheduled job may inherit a smaller PATH. Verify the environment of the actual launcher.'],
  ],
  troubleshooting: [
    ['resource-scope', 'Choose the next check after high load', 'Load is high while the sample still reports available CPU time.', 'load1=9.2 cpu_count=4|cpu_idle=67% io_wait=29%', 'io_wait=', 'High load can include uninterruptible tasks. Consider I/O and task states before calling it CPU saturation.'],
    ['inode-capacity', 'Check the filesystem with free blocks', 'File creation is failing on a prepared filesystem report.', 'blocks_used=30%|inodes_used=100%', 'inodes_used=', 'Inode exhaustion can prevent new file creation even with free blocks.'],
    ['listener-state', 'Separate a listener from reachability', 'A service is reachable locally but absent from the expected remote path.', 'listener=127.0.0.1:8080|remote_test=connection refused', 'listener=', 'A loopback listener is local to the host. Verify the intended binding before inspecting remote access policy.'],
    ['earliest-error', 'Identify the actionable error before restart', 'Find the first failure in an incident timeline.', '08:59 started|09:00 config missing|09:01 restart loop', 'config missing', 'A restart loop can be a symptom. Preserve the initial error and timestamp before intervening.'],
  ],
  webserver: [
    ['response-shape', 'Tell a response status from its body', 'The training HTTP check returned a status line and a body.', 'status=200|body=training page', 'status=', 'A successful status and expected body are separate acceptance checks.'],
    ['config-validation', 'Inspect a failed configuration test', 'A proposed configuration has a syntax failure.', 'validation=failed|problem=unexpected end of file', 'problem=', 'Correct the configuration and rerun validation before reloading the service.'],
    ['upstream-port', 'Find a proxy upstream mismatch', 'The backend health check works on 8080. Compare the proxy target.', 'backend=127.0.0.1:8080|proxy_target=127.0.0.1:8090', 'proxy_target=', 'A working backend can still fail through a proxy if the upstream address or port is wrong.'],
    ['tls-name', 'Compare the expected TLS hostname', 'Check the certificate identity in a prepared audit summary.', 'requested=report.example.com|certificate_dns_name=old.example.com', 'certificate_dns_name=', 'Compare the requested DNS name with the certificate’s applicable DNS identity.'],
  ],
  namespaces: [
    ['uts-view', 'Compare hostname views', 'Record which hostname was visible inside a separate UTS namespace.', 'host_hostname=training-host|workload_hostname=worker', 'workload_hostname=', 'A separate UTS namespace can have a different hostname on the same kernel.'],
    ['mount-view', 'Find a mount present in one view only', 'Two processes report different mount inventories.', 'host=/ /data|workload=/ /scratch', 'workload=', 'Separate mount namespaces can expose different mount lists. Compare the process views directly.'],
    ['identity-map', 'Read the identity mapping inside a user namespace', 'A training process is UID 0 inside. Use the map to find the outer identity.', 'inside outside count|0 1000 1', '0 1000 1', 'This one-ID map maps UID 0 inside to UID 1000 outside.'],
    ['pid-perspective', 'Reconcile two process IDs', 'A single process appears under two identifiers in a prepared inventory.', 'host_pid=4120|inner_pid=1', 'inner_pid=', 'Processes can have different IDs in their own and ancestor PID namespaces.'],
    ['independent-resources', 'Check two different isolation boundaries', 'A workload has its own process view but shares the host network.', 'pid_view=separate|network_view=shared', 'network_view=', 'Namespace membership for PID and network resources is independent.'],
  ],
  cgroups: [
    ['membership', 'Read a workload membership snapshot', 'Find the PID listed under the training cgroup.', 'group=/training/worker|cgroup.procs=4120', 'cgroup.procs=', 'Reading cgroup.procs shows process IDs in the group at the time of inspection.'],
    ['cpu-quota', 'Interpret a CPU quota and period', 'Locate the reported cpu.max pair.', 'cpu.max=50000 100000|cpu.weight=100', 'cpu.max=', 'The quota permits half a CPU period’s worth of aggregate run time in this sample. Weight is a separate proportional control.'],
    ['pid-limit', 'Compare a task count and limit', 'Determine whether the snapshot is at its task limit.', 'pids.current=32|pids.max=32', 'pids.max=', 'The pids controller limits task creation when the configured limit would be violated.'],
    ['ancestor-limit', 'Identify the ancestor memory limit', 'The child has no local maximum. Find the parent’s configured maximum.', 'parent.memory.max=268435456|child.memory.max=max', 'parent.memory.max=', 'The parent ceiling still constrains descendants even without a finite local child limit.'],
    ['event-scope', 'Separate local and hierarchical memory events', 'Find the local count before interpreting a parent event.', 'memory.events oom_kill 2|memory.events.local oom_kill 0', 'memory.events.local', 'Under default behavior memory.events includes descendants. The local counter isolates events for this group.'],
  ],
  containers: [
    ['image-container', 'Match a running container to an image', 'A handoff lists an image and the container created from it.', 'image=training-report:v1|container=report-1 state=running', 'container=', 'An image supplies content and metadata. A container is an instance with its own runtime state.'],
    ['bind-address', 'Identify a loopback-only publication', 'Check the published host address before expecting remote access.', 'host=127.0.0.1:8080|container=80/tcp', 'host=', 'A loopback publication is intended for access on the local host.'],
    ['volume-map', 'Find persistent data before replacing a container', 'Locate the named volume associated with the training service.', 'volume=report-data target=/var/lib/report|container=replaceable', 'volume=', 'Named volume data can survive replacement of the container. Identify the exact volume and mount destination.'],
    ['compose-dependency', 'Separate startup from readiness', 'The dependency process launched but the app cannot connect yet.', 'database=started|health=starting|app=waiting', 'health=', 'A started container can be unready. An explicit health check and appropriate dependency condition can coordinate startup.'],
  ],
  automation: [
    ['inventory-target', 'Review the inventory target before rollout', 'Find the target group in a prepared run plan.', 'inventory_group=training|production_targets=none', 'inventory_group=', 'Confirm the inventory and target pattern before running any automation.'],
    ['repeat-run', 'Interpret a repeat automation result', 'Find the second-run change count with identical desired inputs.', 'first changed=2 failed=0|second changed=0 failed=0', 'second ', 'An unchanged second run supports repeatability for this fixture. Inspect the resulting state too.'],
    ['failed-task', 'Find the first failed task in an automation run', 'Do not proceed to other hosts until the training failure is understood.', 'task=config copy result=ok|task=validate result=failed|task=restart result=skipped', 'result=failed', 'Fix the first failure and validate the resulting state before continuing the rollout.'],
    ['check-mode', 'Distinguish predicted changes from applied changes', 'A prepared preview shows pending work on an isolated inventory.', 'mode=check|predicted_changes=1|applied=no', 'applied=', 'Check-mode behavior depends on module support. A prediction is not evidence that a change was applied.'],
  ],
};

const command = (file, phrase) => `grep -F '${phrase}' ${file}`;

export const workplaceDrills = Object.entries(cases).flatMap(([section, rows]) => rows.map((entry, index) => {
  const [slug, title, scenario, evidence, phrase, whyItWorks] = entry;
  const lines = evidence.split('|');
  const file = slug + '.txt';
  const expectedOutput = lines.filter(line => line.includes(phrase)).join('\n');
  const solution = ['cat ' + file, command(file, phrase)];
  return {
    id: `theory-drill-${section}-${slug}`, section, title, kind: 'guided', level: index % 2 ? 'Intermediate' : 'Beginner',
    scenario: scenario + ' The browser workspace contains prepared example evidence.',
    goals: ['Read the full evidence file.', 'Extract the entry containing ' + phrase + '.'],
    hints: [
      ['Start by inspecting the entire record.', 'Use cat to read ' + file + '.', solution[0]],
      ['The surrounding records provide context for this finding.', 'Use grep -F for the literal text shown in goal 2.', solution[1]],
    ],
    fixtures: { files: { ['/home/alex/' + file]: lines.join('\n') + '\n' } },
    solution, verify: [], expectedOutput, whyItWorks,
    checks: solution.map((_, i) => ({ kind: 'event', commands: solution.slice(0, i + 1).map((value, j) => ({
      command: value, code: 0, ...(j === 1 && { contains: expectedOutput }),
    })) })),
    learnLink: '#/' + section + '/1',
    theoryLink: '#/practice/theory/' + section,
  };
}));

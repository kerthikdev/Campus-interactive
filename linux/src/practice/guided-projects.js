import { guidedLabByTopic } from './guided-labs.js';

// Projects use the linked labs for rehearsal and their own checklist for evidence.
const pathways = [
  {
    id: 'host-handoff', title: 'Hand over a Linux workstation', sections: ['basics', 'commands', 'files', 'users', 'groups', 'permissions', 'env'],
    scenario: 'A developer is taking over a training workstation. Prepare a handoff that proves what is installed, what belongs to the team and how access works.',
    architecture: 'Host inventory → workspace → account and group → access checks → handoff',
    milestones: [
      ['Inventory the host', 'Record the shell, distribution and running kernel in separate fields. Capture the command and result for each field.'],
      ['Build a release workspace', 'Use a private training directory. Create a release file and a relative symlink, then show what changes when the target is renamed. Restore the target afterwards.'],
      ['Verify shared access', 'On an isolated training VM or supported lab, document owner, group and directory mode. Compare access for an approved member and a non-member. Check membership in a fresh session.'],
      ['Write the handoff', 'Record the workspace path, the login account’s effective PATH, and who can read and write. Include how to remove or reset only the training workspace.'],
    ],
    deliverables: ['Host inventory and workspace tree.', 'Expected versus observed access matrix and handoff notes.'],
  },
  {
    id: 'service-recovery', title: 'Diagnose and recover a reporting service', sections: ['processes', 'services', 'logs', 'monitoring', 'troubleshooting'],
    scenario: 'A report has stopped arriving. Build a timed incident record and establish the cause before changing service state.',
    architecture: 'Alert → service status → journal and process evidence → validation',
    milestones: [
      ['Establish the baseline', 'Record the observation time, unit name, load and available memory. Separate current state from enabled state.'],
      ['Scope the failure', 'Capture the failed unit and relevant journal window. Compare the worker and parent process where present. Quote the earliest actionable error.'],
      ['Propose one recovery', 'Write the smallest reversible change and its rollback. In the browser identify expected evidence. Apply changes only to a disposable service you own.'],
      ['Validate recovery', 'Record the service status, a fresh successful run and any remaining warning. If working from prepared evidence, label your validation as a plan.'],
    ],
    deliverables: ['Incident timeline, root-cause evidence and recovery validation or plan.'],
  },
  {
    id: 'storage-capacity', title: 'Plan a data-volume expansion', sections: ['disks', 'filesystems', 'lvm', 'swap'],
    scenario: 'A team needs more room for application data. Use a storage inventory to find the correct layer, then prepare a reversible change.',
    architecture: 'Device → physical volume → volume group → logical volume → mounted filesystem',
    milestones: [
      ['Identify devices and mounts', 'Record source, mount point and filesystem type. Confirm that the proposed data device is separate from boot and swap.'],
      ['Measure the bottleneck', 'Compare block usage, inode usage and free space in the volume group. Explain which layer needs work.'],
      ['Write the change plan', 'Record the starting and target size. Explain how the filesystem is grown after volume expansion. Use only a disposable disk for any destructive rehearsal.'],
      ['Verify and plan recovery', 'Check logical-volume size and mounted filesystem capacity separately. Document the tested backup or the evidence required before proceeding.'],
    ],
    deliverables: ['Before and after storage map or proposed target map.', 'Verification checklist and recovery plan.'],
  },
  {
    id: 'secure-access', title: 'Review secure access to a private service', sections: ['networking', 'ssh', 'security', 'firewall'],
    scenario: 'An administrator needs approved remote access to an isolated service. Prepare a change report with a trusted verification and recovery path.',
    architecture: 'Approved client → host identity → authentication → service policy',
    milestones: [
      ['Baseline the connection', 'For your training host, record the destination, selected route, name lookup and listener. Use documentation addresses in paper plans.'],
      ['Confirm host identity', 'Compare the observed fingerprint with an independent trusted record. If it differs, stop and record the discrepancy. Keep private keys out of all submissions.'],
      ['Review access policies', 'Compare runtime and saved firewall policy. Document the intended clients and inspect any denial record before changing permissions.'],
      ['Validate and recover', 'Write expected allow and deny cases. For a private VM rehearsal, use a separate approved session and keep console recovery available.'],
    ],
    deliverables: ['Access-test matrix, host identity checklist and rollback plan.'],
  },
  {
    id: 'patch-window', title: 'Prepare a kernel patch window', sections: ['packages', 'boot', 'kernel'],
    scenario: 'A training server has received a new kernel package. Plan the reboot and show how to tell whether it worked.',
    architecture: 'Repository → installed package → boot entry → running kernel',
    milestones: [
      ['Record the baseline', 'Capture installed and candidate package versions, the running kernel and the current boot mode.'],
      ['Prepare recovery', 'Document console access, a known-good boot choice and service checks. Rehearse only on a disposable VM.'],
      ['Validate the new boot', 'Record the selected kernel and final running release. Use boot logs to distinguish loader, initramfs and service failures.'],
      ['Define the rollback threshold', 'Specify when to stop, when to return to the known-good boot entry and which service check confirms recovery.'],
    ],
    deliverables: ['Before and after evidence or expected results, plus a rollback decision record.'],
  },
  {
    id: 'scheduled-restore', title: 'Schedule a report backup and prove restore', sections: ['scripting', 'scheduling', 'backup', 'text'],
    scenario: 'An internal report needs a scheduled backup and a restore procedure that verifies data independently.',
    architecture: 'Report files → script → scheduler → archive → scratch restore',
    milestones: [
      ['Prepare the fixture', 'Create a disposable source and an empty restore location. Document filenames, record counts and a checksum baseline.'],
      ['Build the script', 'Quote paths, validate inputs and propagate failures. Test a valid source and a missing source before scheduling.'],
      ['Choose one scheduler', 'Translate the required run time into cron fields or an OnCalendar entry. Record PATH, time zone and missed-run behavior.'],
      ['Verify a clean restore', 'Restore into the scratch location. Compare content or checksums and count error types from the run log. Keep the original data intact.'],
    ],
    deliverables: ['Script, schedule and run log.', 'Restore proof with one documented failure case.'],
  },
  {
    id: 'isolated-web-workload', title: 'Validate an isolated web workload', sections: ['webserver', 'namespaces', 'cgroups', 'containers'],
    scenario: 'A local test workload sits behind a reverse proxy. Show where it listens, what is isolated and how it is limited.',
    architecture: 'Loopback client → reverse proxy → container listener → application volume',
    milestones: [
      ['Map the request path', 'Draw the client, proxy, upstream and published port. Explain how you would distinguish a missing upstream from a proxy that never bound its port.'],
      ['Identify isolation', 'Compare same-host namespace handles from the lab. State separately whether the process and network views are shared.'],
      ['Verify resource controls', 'Record the cgroup v2 memory limit and a usage sample with units. Explain how to check for memory-related events.'],
      ['Record the deployment checks', 'Record the image, expected endpoint response, persisted volume data and a local rollback path. Use only an isolated owned workload.'],
    ],
    deliverables: ['Request-path diagram, isolation table and resource controls evidence.', 'Smoke test and rollback checklist.'],
  },
  {
    id: 'repeatable-configuration', title: 'Prove repeatable configuration', sections: ['automation'],
    scenario: 'A small configuration rollout must be safe to run again with the same inputs.',
    architecture: 'Training inventory → configuration play → validation → second run',
    milestones: [
      ['Scope the inventory', 'Use localhost or a disposable owned VM. Record the intended target and a harmless scratch configuration file.'],
      ['Define desired state', 'Use an appropriate declarative module to manage the file. Specify how to check expected content and permissions.'],
      ['Compare two runs', 'Capture the first run and repeat with identical inputs. Check both the change counters and the resulting file state.'],
      ['Test recovery', 'Introduce a known difference only in the scratch file and show how the next run restores the desired state. Record how to clean up.'],
    ],
    deliverables: ['Inventory, playbook, first and second run summaries, and final-state verification.'],
  },
  {
    id: 'workspace-inventory', title: 'Build a workspace inventory', level: 'Beginner', extra: true,
    sections: ['basics', 'commands', 'files'], minutes: 35, skills: ['Shell navigation', 'File copying', 'Verification'],
    scenario: 'An incoming teammate needs to locate a sample release file and confirm what belongs in the handoff.',
    architecture: 'Virtual home directory → handoff folder → verified file list',
    milestones: [
      ['Locate the training workspace', 'Print your current directory and compare a normal listing with one that includes hidden entries.'],
      ['Build the handoff', 'Create a new folder and copy the training release marker into it. Leave the original in place.'],
      ['Record verification', 'Show both paths and their contents. Write two sentences explaining where the next person should look and what they should see.'],
    ],
    deliverables: ['Working-directory transcript, handoff listing and a short verification note.'],
    solution: 'Complete the navigation lab, then repeat the handoff lab with a clean workspace. Confirm the copied marker with both the original and destination as arguments to cat.',
  },
  {
    id: 'resource-incident', title: 'Investigate a constrained workload', level: 'Advanced', extra: true,
    sections: ['cgroups', 'monitoring', 'logs', 'troubleshooting'], minutes: 100, skills: ['cgroup v2', 'Counter interpretation', 'Incident reporting'],
    scenario: 'A worker restarts under load even though the host appears to have free memory. Build a falsifiable diagnosis from multiple samples.',
    architecture: 'Host metrics + workload counters + service journal → incident timeline',
    milestones: [
      ['Establish the scope', 'Draw the cgroup hierarchy and record the workload and host measurement boundaries. Identify which statistics are hierarchical.'],
      ['Compare two samples', 'Collect two prepared or isolated-workload samples. Calculate the change in memory.events counters and correlate it with the journal timeline.'],
      ['Test competing explanations', 'Distinguish configured limits, transient usage and an unrelated exit. State what evidence would disprove each explanation.'],
      ['Write the operational handoff', 'Specify validation and rollback criteria for the smallest proposed change. Keep a no-change recommendation if the evidence remains inconclusive.'],
    ],
    deliverables: ['Timestamped evidence, competing hypotheses and a validation and rollback plan.'],
    solution: 'A counter increase correlated with a restart supports investigating workload memory pressure. A later low usage reading by itself cannot explain the earlier exit. Check the ancestor policy, event scope and the service journal before proposing a change.',
  },
];

export const guidedProjects = pathways.map(({ id, milestones, level = 'Intermediate', ...project }) => ({
  ...project,
  id: 'guided-' + id,
  level,
  preparation: project.sections.map(section => {
    const { id, title } = guidedLabByTopic.get(section);
    return { id, section, title };
  }),
  requirements: milestones.map(([title]) => title),
  guidance: milestones.map(([, instruction]) => instruction),
  rubric: ['40% accurate baseline and scope.', '40% verification evidence for the milestones.', '20% clear handoff and safe recovery.'],
}));

export const guidedProjectByTopic = new Map(guidedProjects.filter(project => !project.extra).flatMap(project =>
  project.sections.map(section => [section, project])));

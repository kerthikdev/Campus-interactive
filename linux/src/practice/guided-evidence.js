// Each case is prepared evidence from a fictional training host. Commands run
// against these files in the browser shell, never against a live service.
export const evidenceCases = {
  lvm: [
    'Check both layers after LVM growth', 'A logical volume was extended. The application still reports its old storage capacity.',
    'vg=vgdata free=3GiB\nlv=lvapp size=7GiB\nfilesystem=ext4 size=5GiB',
    'lv=lvapp', 'filesystem=', 'The logical volume and its filesystem report different sizes. Verify the correct filesystem and its supported growth procedure separately.',
  ],
  ssh: [
    'Decide whether an SSH host key is trusted', 'An operator sees a changed host key after a planned rebuild. Compare it with the independently provided inventory.',
    'observed: SHA256:TRAINING-KEY-B\napproved: SHA256:TRAINING-KEY-A',
    'observed:', 'approved:', 'These are fictional fingerprint labels. With a mismatch, stop and verify the replacement through a trusted channel before updating the known key.',
  ],
  scripting: [
    'Trace a branch through a script result', 'A release script checks a manifest before importing it.',
    'manifest_check_exit=1\nbranch=reject\nimported=no',
    'manifest_check_exit=', 'branch=', 'An exit status of zero is success in shell conditionals. Here the nonzero check selected the rejection path before any import.',
  ],
  scheduling: [
    'Review a scheduled job after downtime', 'Compare two timer configurations before choosing one for a calendar-based job.',
    'timer=report-normal OnCalendar=daily Persistent=false\ntimer=report-catchup OnCalendar=daily Persistent=true',
    'Persistent=false', 'Persistent=true', 'For an OnCalendar timer, Persistent can trigger a catch-up activation when a run was missed while the timer was inactive. It does not replay every missed run.',
  ],
  security: [
    'Review an access-control denial', 'An application reports permission denied even though the file owner is correct.',
    'file-owner=reporter\npolicy=SELinux mode=enforcing\naudit=AVC denied operation=read service=reporter',
    'file-owner=', 'AVC denied', 'The audit record points to a mandatory access-control denial. Investigate the actual label and policy before proposing a minimal correction.',
  ],
  firewall: [
    'Compare runtime and saved firewall policy', 'A service is reachable today. Check whether the same rule appears in the saved policy for the active zone.',
    'zone=public runtime-services=ssh,https\nzone=public permanent-services=ssh',
    'runtime-services=', 'permanent-services=', 'The two policy views differ. A service allowed only in runtime may stop being allowed after reload. Preserve recovery access before making changes.',
  ],
  boot: [
    'Locate a boot failure by stage', 'A console handoff indicates that the loader found a kernel but early user space failed.',
    'loader=GRUB selected kernel and initramfs\ninitramfs=root UUID not found\nsystemd=not reached',
    'loader=', 'initramfs=', 'Check that the root identifier and early boot storage support match the system. A normal systemd service restart cannot repair a failure before systemd starts.',
  ],
  swap: [
    'Distinguish swap configured from swap active', 'A system has a swap entry on disk but an incident report shows no active swap.',
    'fstab-entry=/swapfile none swap sw 0 0\nactive-swap=none',
    'fstab-entry=', 'active-swap=', 'A persistent entry expresses intent. Runtime evidence is needed to establish activation. Verify filesystem support and the cause of the inactive entry first.',
  ],
  text: [
    'Build an error tally', 'Inspect the two error types in a report. The final count is calculated by the browser shell.',
    'INFO ready\nERROR timeout\nERROR config\nERROR timeout',
    '^ERROR ', '^ERROR ',
    'Filter before grouping. Sorting makes duplicate lines adjacent so uniq -c counts each group.',
  ],
  troubleshooting: [
    'Choose the next incident check', 'A report service is slow, but a resource snapshot points away from memory and toward its startup failure.',
    'memory-available=5GiB\nroot-block-use=38%\nreport.service=failed',
    'memory-available=', 'report.service=failed', 'Use the failed service and its timestamp to scope the journal search. Capture the cause before restarting.',
  ],
  containers: [
    'Trace a port mapping and volume', 'Review how a training container exposes a service and retains state.',
    'port=127.0.0.1:8080->80/tcp\nvolume=report-data:/var/lib/report\ncontainer=report',
    'port=', 'volume=', 'The published host address is loopback. The named volume has its own lifecycle and can outlive container removal.',
  ],
  automation: [
    'Check a repeated configuration run', 'An automation play was applied twice with unchanged inputs.',
    'run=1 ok=3 changed=1 failed=0\nrun=2 ok=3 changed=0 failed=0',
    'run=1', 'run=2', 'A clean second run is evidence of convergence for this fixture. It does not prove idempotence under every input or failure mode.',
  ],
};

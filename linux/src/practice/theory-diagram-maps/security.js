const chapters = [
  ['Apply controls at several layers', 'Network, host and application controls each limit a different part of the request path.', 'proc|External client', 'firewall|Network boundary', 'auth|Host policy', 'service|Application'],
  ['Review identities and grants', 'Inspect account details, group memberships and privileges granted to each identity.', 'file|Account record', 'user|Effective identity', 'group|Membership', 'auth|Privilege policy'],
  ['Check SSH policy before changing access', 'Review the main configuration and included files, validate syntax, and test an approved session.', 'file|sshd_config', 'dir|sshd_config.d', 'shell|sshd -t', 'server|Test session'],
  ['Inspect file access by role', 'Read a file’s ownership and modes to decide which identities can access it.', 'shell|ls -l', 'file|/etc/passwd', 'user|Owner', 'group|Group'],
  ['Inspect a program’s capabilities', 'getcap reports file capabilities, which can grant narrower privileges than unrestricted root execution.', 'shell|getcap', 'file|/usr/bin/ping', 'auth|File capability'],
  ['Match listeners to firewall policy', 'Compare listening sockets with the services the firewall is meant to expose.', 'shell|ss -tulnp', 'service|Listening socket', 'firewall|Firewall policy'],
  ['Trace a mandatory policy decision', 'SELinux and AppArmor can restrict operations through mandatory access policy.', 'proc|Confined process', 'auth|Mandatory policy', 'file|Requested resource'],
  ['Trace a login through PAM', 'A PAM-aware service uses its configured modules to check authentication and account policy.', 'user|Login attempt', 'service|PAM-aware service', 'auth|Module checks'],
  ['Follow evidence in the journal', 'Filter the SSH unit’s journal and correlate relevant events during the review interval.', 'service|SSH service', 'log|Journal entries', 'shell|journalctl -u'],
  ['Review and verify package updates', 'Refresh package metadata, identify available updates, and verify the installed state after patching.', 'shell|apt update', 'pkg|Available updates', 'file|Verified package state'],
  ['Review what runs on the host', 'List running services and decide which services the host role actually requires.', 'shell|systemctl list-units', 'service|Running services', 'file|Required service list'],
  ['Separate image and runtime controls', 'A restricted container depends on both its image contents and the permissions granted at runtime.', 'pkg|Base image', 'container|Application container', 'auth|Runtime permissions'],
  ['Review EC2 security boundaries', 'Cloud network rules and guest controls protect distinct boundaries around the instance.', 'proc|External traffic', 'firewall|Security group', 'server|EC2 guest', 'auth|Host controls'],
  ['Deliver secrets to authorized workloads', 'Grant the workload access to the required secret and keep its value out of shared configuration and logs.', 'storage|Secret store', 'auth|Workload authorization', 'service|Application'],
  ['Preserve evidence before recovery', 'Record relevant journal events, contain the incident as appropriate and verify the recovery.', 'log|Journal evidence', 'auth|Containment', 'service|Verified recovery'],
  ['Check a change before applying it', 'Automated policy checks review proposed configuration and record compliance results.', 'file|Proposed change', 'proc|Policy checks', 'file|Compliance evidence'],
  ['Start a security diagnosis with evidence', 'Identify the requester and resource, then inspect the applicable policy and logs.', 'user|Requester', 'file|Target resource', 'auth|Policy', 'log|Evidence'],
  ['Validate hardening in a lab', 'Record the baseline, apply a scoped change in the lab and verify the intended access.', 'file|Lab baseline', 'auth|Scoped policy change', 'monitor|Verification'],
  ['Review identity, exposure and evidence', 'Use the diagrams to recall how the controls relate before attempting the interview questions.', 'user|Identity', 'firewall|Exposure', 'log|Evidence'],
  ['Choose the right security inspection tool', 'Review identity, listeners and policy with the command that reports each kind of evidence.', 'shell|id|Credentials', 'shell|ss|Listeners', 'shell|getcap|File capabilities'],
  ['Trace the capstone request path', 'Review exposure at the public boundary and access controls on the production application host.', 'proc|Internet client', 'firewall|Cloud boundary', 'server|EC2 host', 'service|Application'],
];
const notes = {
  overview: ['Follow an access request', 'Check who is asking, which object they want and which policy applies.', 'user|Requester', 'auth|Policy check', 'file|Requested object'],
  'sudo-sudoers': ['Authorize one privileged operation', 'sudo evaluates the caller, target identity and command against policy.', 'user|Caller', 'file|sudoers policy', 'proc|Requested command'],
  selinux: ['Compare the SELinux contexts', 'Policy checks the operation against the process domain and the target type.', 'proc|Source domain', 'file|Target type', 'auth|SELinux decision'],
  apparmor: ['Connect a program to its profile', 'AppArmor constrains a program according to the rules of its loaded profile.', 'proc|Application', 'file|AppArmor profile', 'auth|Policy result'],
  'hardening-fail2ban': ['React to repeated log events', 'A Fail2ban jail matches log events and invokes its configured action when its threshold is met.', 'log|Matching events', 'service|Fail2ban jail', 'firewall|Configured action'],
  recap: ['Check layered controls after a change', 'Verify privileges, effective security policy and available audit evidence.', 'auth|Privilege review', 'firewall|Exposure review', 'log|Audit evidence'],
};

export const securityDiagrams = Object.fromEntries([
  ['security/masterclass/overview', ['Host hardening layers', 'Reduce exposure and enforce identity, filesystem and service policy on the host.', 'firewall|Network exposure', 'user|Identity', 'file|Filesystem', 'service|Service policy']],
  ['security/masterclass/objectives', ['From hardening to response', 'The module covers access controls, audit evidence and incident response.', 'auth|Access controls', 'log|Audit evidence', 'monitor|Incident response']],
  ...chapters.map((entry, i) => ['security/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['security/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

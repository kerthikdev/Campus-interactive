const chapters = [
  ['Decide what happens to a packet', 'The firewall evaluates the packet against policy and applies the configured verdict.', 'file|Packet', 'firewall|Rule evaluation', 'auth|Allow or deny'],
  ['Connect ports to tracked traffic', 'Protocol and endpoint ports identify traffic, while connection tracking records its state.', 'proc|Source endpoint', 'file|TCP or UDP', 'firewall|Connection state', 'server|Destination port'],
  ['Locate packet filtering in the kernel', 'Netfilter hooks inspect packets at different points along the local and forwarded paths.', 'hw|Ingress interface', 'kernel|Netfilter hooks', 'firewall|Path-specific rules'],
  ['Inspect the Ubuntu host policy', 'Check UFW status and confirm the rule for the intended service.', 'shell|ufw status', 'firewall|UFW rules', 'service|Allowed service'],
  ['Bind firewall policy to a zone', 'A firewalld zone applies policy to its bound interfaces or source addresses.', 'hw|Bound interface', 'firewall|firewalld zone', 'service|Allowed services'],
  ['Read an nftables ruleset', 'Inspect tables, their chains and the rules that select a verdict.', 'shell|nft list ruleset', 'file|Table', 'firewall|Base chain', 'auth|Rule verdict'],
  ['Identify the iptables backend', 'Check the version and inspect the active chain before changing a compatibility ruleset.', 'shell|iptables --version', 'file|Compatibility backend', 'firewall|Active chain'],
  ['Start with required network flows', 'Define the application flows and management path before allowing traffic in production.', 'proc|Client traffic', 'firewall|Required flows', 'service|Application port', 'auth|Management policy'],
  ['Compare cloud firewall layers', 'Security groups are stateful and attach to network interfaces. Network ACLs are stateless and apply at subnet boundaries.', 'firewall|Network ACL|Subnet', 'firewall|Security group|Interface', 'server|Instance'],
  ['Follow a published container port', 'Review host port publication and the forwarding rules on the path to the container.', 'proc|Client connection', 'hw|Host port', 'firewall|Forwarding policy', 'container|Container port'],
  ['Select pods with network policy', 'A supported network plugin applies ingress or egress policy to pods selected by labels.', 'file|Pod selector', 'firewall|NetworkPolicy', 'container|Selected pod'],
  ['Observe blocked traffic', 'Enable the policy’s logging where appropriate and correlate firewall logs with the connection time.', 'file|Connection attempt', 'firewall|Firewall verdict', 'log|Firewall log'],
  ['Diagnose a connection timeout', 'Check the listener, route and filters with evidence before changing a rule.', 'proc|Timed-out client', 'firewall|Path policy', 'service|Server listener'],
  ['Record the lab baseline before a rule change', 'Inspect the lab addresses and route, then test the intended traffic after editing policy.', 'shell|ip -br addr', 'shell|ip route', 'firewall|Lab rules', 'monitor|Connectivity test'],
  ['Work through the firewall labs', 'Apply policy in the lab and record which traffic was allowed or blocked.', 'file|Lab scenario', 'firewall|Policy change', 'log|Observed verdicts'],
  ['Review where policy applies', 'Review packet state, rule order and filtering scope before answering the questions.', 'file|Packet state', 'firewall|Rule order', 'auth|Filtering scope'],
  ['Inspect the active firewall', 'Choose the inspection tool that matches the firewall running on the host.', 'shell|ufw status', 'shell|firewall-cmd', 'shell|nft list ruleset'],
  ['Limit exposure across the AWS app', 'Trace approved traffic across the cloud boundary, the host policy and the application.', 'proc|Application clients', 'firewall|Cloud policy', 'firewall|Host policy', 'service|App endpoint'],
];
const notes = {
  overview: ['Filter traffic at the host', 'Traffic reaches the firewall before the configured verdict determines whether it can continue.', 'hw|Network interface', 'firewall|Host filter', 'service|Listening service'],
  firewalld: ['Compare runtime and permanent policy', 'Inspect the zone that handles the traffic and verify that intended changes survive reload.', 'firewall|Active zone', 'file|Runtime policy', 'file|Permanent policy'],
  ufw: ['Review UFW before applying it', 'Verify management access and inspect the active rules when configuring UFW.', 'shell|ufw status verbose', 'firewall|Active rule set', 'auth|Management access'],
  nftables: ['Follow a packet through a chain', 'The chain evaluates its rules and applies a matching verdict or its base policy.', 'file|Incoming packet', 'firewall|Rule chain', 'auth|Verdict or policy'],
  'saving-testing-rules': ['Test and confirm persistence', 'Keep a recovery path while checking live connectivity and the saved rules.', 'file|Saved policy', 'firewall|Active firewall', 'monitor|Connectivity test'],
  recap: ['Check exposure after changes', 'Compare intended access with the listeners, live policy and observed traffic.', 'service|Listeners', 'firewall|Active policy', 'log|Observed traffic'],
};

export const firewallDiagrams = Object.fromEntries([
  ['firewall/masterclass/overview', ['A host firewall in context', 'Host rules decide which traffic can reach local applications or pass through the machine.', 'proc|Peer', 'firewall|Linux host filter', 'server|Application host']],
  ['firewall/masterclass/objectives', ['From packet fields to operations', 'Learn how traffic is identified, how Linux filters it and how to verify a policy.', 'file|Packet fields', 'kernel|Linux filtering', 'monitor|Policy verification']],
  ...chapters.map((entry, i) => ['firewall/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['firewall/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

import { useNetworkingStage } from './_network-stage.js';
import { walkthrough } from './_walkthrough.js';

const host = ['Host', 'Linux'];
const nic = ['Interface', 'eth0'];
const ip = ['IPv4 address', '192.0.2.10/24'];
const route = ['Default route', 'via 192.0.2.1'];
const dns = ['DNS resolver', '192.0.2.53'];
const client = ['Client', '192.0.2.10'];
const server = ['Destination', '203.0.113.20'];
const profile = ['Saved profile', 'lab'];
const local = ['Files', '/etc/hosts'];
const resolver = ['DNS', 'Configured resolver'];
const routeQuery = 'ip route get 203.0.113.20';

export const networking = useNetworkingStage(walkthrough('networking', 'Trace an address, route, name, packet and socket on a Linux host.', [
  ['grid', 'A host sends through a network interface. When an application starts with a name, it resolves that name before using the resulting address to choose a route.', 'A working interface, correct address, route and name resolution are separate checks.', [
    ['Host', 'Start at the Linux host.', [host]],
    ['Interface', 'Identify the interface that can carry traffic.', [host, nic], 'ip link show'],
    ['Address', 'Find its configured IPv4 address and prefix.', [host, nic, ip], 'ip a'],
    ['Route', 'Check the route beyond the directly connected subnet.', [nic, ip, route], 'ip r'],
    ['Name and send', 'Resolve the name, then use the route for the address and send via eth0.', [nic, ip, route, dns], 'getent ahostsv4 example.com', null, 'outbound'],
  ]],
  ['rows', 'The ip utility reports interface state, addresses and routes. Changes made with ip are runtime state unless another service or configuration reapplies them.', 'Use ip route get to see the kernel’s chosen route for one destination.', [
    ['Links', 'List interfaces and their link state.', [nic], 'ip link show'],
    ['Addresses', 'List addresses associated with the interface.', [nic, ip], 'ip a'],
    ['Routes', 'Show the routing table, including its default entry.', [ip, route], 'ip r'],
    ['Choose', 'Ask the kernel how it would reach a specific destination.', [route, server, ['Selected egress', 'eth0 → 192.0.2.1']], routeQuery],
    ['Temporary', 'Add an address to the lab interface without editing a saved profile.', [nic, ip, ['Runtime only', '192.0.2.50/24']], 'sudo ip addr add 192.0.2.50/24 dev eth0'],
    ['After reboot', 'The additional address disappears if nothing reapplies it.', [nic, ip, ['Temporary IP', 'Not restored', 'warn']], 'ip a'],
  ]],
  ['lanes', 'NetworkManager stores connection profiles separately from current device state. Change a saved profile, then activate it on the intended interface.', 'Confirm that autoconnect is enabled and use a disposable host or console when changing a live network path.', [
    ['Saved', 'List saved NetworkManager profiles.', [profile, nic], 'nmcli connection show'],
    ['Edit', 'Save an address, gateway, DNS resolver and autoconnect setting on the lab profile.', [profile, ['Saved IPv4', '192.0.2.10/24']], 'sudo nmcli connection modify lab ipv4.method manual ipv4.addresses 192.0.2.10/24 ipv4.gateway 192.0.2.1 ipv4.dns 192.0.2.53 connection.autoconnect yes'],
    ['Activate', 'Activate the saved profile to apply it to the interface.', [profile, ['Active device', 'eth0 · configured', 'good']], 'sudo nmcli connection up lab', null, 'send'],
    ['Restart', 'At boot, NetworkManager can bring up the saved autoconnect profile again.', [profile, ['After reboot', 'Profile reapplied', 'good']]],
    ['Verify', 'Compare the stored profile and live interface state.', [profile, ['Current device', 'Check live state']], 'nmcli connection show lab\nip a'],
  ]],
  ['branch', 'Changing the system hostname does not publish a DNS record. Name service switch configuration determines which sources a lookup uses and how their results affect continuation.', 'Use getent to follow the host’s configured name lookup path. A direct DNS utility tests DNS specifically.', [
    ['Name', 'Inspect the current local hostname.', [host], 'hostnamectl status'],
    ['Rename', 'Set the lab host name. This changes local identity.', [['Host name', 'lab.example.com']], 'sudo hostnamectl set-hostname lab.example.com'],
    ['Order', 'Inspect the hosts entry. This diagram uses an example files-then-DNS order.', [['Example order', 'files → dns'], local, resolver], "grep '^hosts:' /etc/nsswitch.conf"],
    ['Lookup', 'Look for the name in the configured sources. With files first, a matching hosts entry can end the lookup.', [['Name lookup', 'lab.example.com'], local, resolver], 'getent ahostsv4 lab.example.com'],
    ['Result', 'In this example the local hosts entry supplies the documentation address.', [['Resolved name', 'lab.example.com'], ['Local match', '192.0.2.10', 'good']], 'getent ahostsv4 lab.example.com'],
  ]],
  ['lanes', 'Ping sends ICMP Echo Requests. A matching Echo Reply lets ping measure round-trip time; a timeout records a missing reply.', 'Packet filtering or rate limiting can suppress replies even while the host and its services are up.', [
    ['Ready', 'Choose a destination in the lab network.', [client, server]],
    ['Echo out', 'Send one ICMP Echo Request from the client.', [client, server], 'ping -c 1 203.0.113.20', null, 'send'],
    ['Echo back', 'A matching Echo Reply returns to the client.', [client, server, ['Echo Reply', 'RTT = reply − send', 'good']], null, null, 'receive'],
    ['Loss', 'If no reply arrives by the deadline, the request counts as loss.', [client, server, ['Timeout', 'No reply received', 'warn']]],
    ['Interpret', 'Check routing and the relevant service before concluding that the host is down.', [client, server, ['Next check', 'Route and service']], routeQuery],
  ]],
  ['trail', 'Traceroute sends probes with increasing time-to-live (TTL). A router that expires a probe can report itself, but a hop can also remain silent.', 'An asterisk marks a probe without a response. Later replies can still identify additional hops.', [
    ['Start', 'Start one probe per hop in this illustrative lab trace.', [['Client', 'Start probes']], 'traceroute -n -q 1 203.0.113.20'],
    ['TTL 1', 'The first router expires the first probe and can report back.', [['Hop 1', '192.0.2.1']], null, null, 'probe'],
    ['TTL 2', 'The second probe has one more hop. No reply appears, so show an asterisk.', [['Hop 1', '192.0.2.1'], ['Hop 2', '* · no reply', 'warn']], null, null, 'probe'],
    ['TTL 3', 'A later reply can still identify the destination even though a prior hop was silent.', [['Hop 1', '192.0.2.1'], ['Hop 2', '* · no reply', 'warn'], ['Hop 3', 'Destination', 'good']], null, null, 'probe'],
    ['Read it', 'Read the positions in order. These addresses and hops illustrate the method.', [['Hop 1', 'Router'], ['Hop 2', '* · no reply'], ['Hop 3', 'Destination']]],
  ]],
  ['lanes', 'A listening socket accepts new connections. An established TCP socket has both a local and a remote endpoint.', 'Socket state and ownership answer different questions. Process details can require privilege.', [
    ['Inspect', 'List sockets on the local host.', [host], 'ss -a'],
    ['Listen', 'Ask for listening TCP sockets with numeric addresses and process details.', [['LISTEN', '192.0.2.10:22'], ['Process', 'sshd (example)']], 'sudo ss -lntp'],
    ['Peer', 'An incoming established session has a peer address and port.', [['Local :22', '192.0.2.10'], ['Peer :51000', '192.0.2.40']], 'ss -nt state established', null, 'receive'],
    ['Connected', 'The same established socket links these endpoints.', [['Local :22', '192.0.2.10'], ['Peer :51000', '192.0.2.40'], ['ESTAB', 'Example session', 'good']]],
    ['Verify', 'Use the listener list and session list to answer different questions.', [['LISTEN', 'Accepts new peers'], ['ESTAB', 'Connected peer']], 'sudo ss -lntp\nss -nt state established'],
  ]],
  ['stack', 'Work from local link state toward the service. Each check narrows the cause before you move up a layer.', 'A reachable address alone does not prove that the correct application is listening.', [
    ['Interface', 'Check that the expected interface is present and up.', [nic], 'ip link show'],
    ['Address', 'Verify the address and prefix.', [nic, ip], 'ip a'],
    ['Route', 'Ask which route the kernel selects for the destination.', [nic, ip, route], routeQuery],
    ['Name', 'Verify that the application name resolves through the local configuration.', [['Name', 'example.com'], dns], 'getent ahostsv4 example.com'],
    ['Port', 'Check the expected listener on the server.', [['Name', 'example.com'], ['Port', 'Check listener', 'good']], 'sudo ss -lntp'],
  ]],
]));

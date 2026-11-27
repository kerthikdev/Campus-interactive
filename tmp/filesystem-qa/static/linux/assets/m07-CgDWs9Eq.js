const e={"m07/overview/s1":{markdown:`# Linux Administration Masterclass — Module 7: Network Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

Linux Network Management is the process of configuring network interfaces, assigning IP addresses, managing routes, resolving DNS names, controlling network traffic with firewalls, and troubleshooting connectivity.

For DevOps and Cloud Engineering, networking is fundamental. A perfectly healthy application can still be unavailable because of an incorrect IP address, missing route, DNS failure, blocked port, or cloud security group.

This module teaches both **how to configure Linux networking** and **how to diagnose network failures systematically**.

## Complete syllabus

1. Networking fundamentals and the TCP/IP model
2. Network interfaces, MAC addresses, IP addresses and CIDR
3. IP configuration: static vs DHCP
4. ifconfig vs ip commands
5. Ubuntu networking with Netplan
6. NetworkManager and nmcli
7. DNS resolution and /etc/resolv.conf
8. Linux routing tables and default gateways
9. TCP, UDP, ports and listening sockets
10. Linux firewall architecture: Netfilter and nftables
11. UFW, firewalld and iptables
12. Connectivity tools: ping, traceroute, dig, ss, curl
13. Packet capture with tcpdump
14. AWS VPC and EC2 networking
15. Production troubleshooting and root cause analysis
16. Hands-on labs, interview questions and capstone

**Remote server safety**

Changing IP addresses, default routes, DNS settings, or firewall rules can immediately disconnect your SSH session. Practice configuration changes on a disposable VM with console access. On a production EC2 instance, plan recovery before applying network changes.
`,html:`<h3 id="theory-linux-administration-masterclass-module-7-network-management">Linux Administration Masterclass — Module 7: Network Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE</p>
<p>Linux Network Management is the process of configuring network interfaces, assigning IP addresses, managing routes, resolving DNS names, controlling network traffic with firewalls, and troubleshooting connectivity.</p>
<p>For DevOps and Cloud Engineering, networking is fundamental. A perfectly healthy application can still be unavailable because of an incorrect IP address, missing route, DNS failure, blocked port, or cloud security group.</p>
<p>This module teaches both <strong>how to configure Linux networking</strong> and <strong>how to diagnose network failures systematically</strong>.</p>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li>Networking fundamentals and the TCP/IP model</li>
<li>Network interfaces, MAC addresses, IP addresses and CIDR</li>
<li>IP configuration: static vs DHCP</li>
<li>ifconfig vs ip commands</li>
<li>Ubuntu networking with Netplan</li>
<li>NetworkManager and nmcli</li>
<li>DNS resolution and /etc/resolv.conf</li>
<li>Linux routing tables and default gateways</li>
<li>TCP, UDP, ports and listening sockets</li>
<li>Linux firewall architecture: Netfilter and nftables</li>
<li>UFW, firewalld and iptables</li>
<li>Connectivity tools: ping, traceroute, dig, ss, curl</li>
<li>Packet capture with tcpdump</li>
<li>AWS VPC and EC2 networking</li>
<li>Production troubleshooting and root cause analysis</li>
<li>Hands-on labs, interview questions and capstone</li>
</ol>
<p><strong>Remote server safety</strong></p>
<p>Changing IP addresses, default routes, DNS settings, or firewall rules can immediately disconnect your SSH session. Practice configuration changes on a disposable VM with console access. On a production EC2 instance, plan recovery before applying network changes.</p>
`,headings:[{id:"theory-linux-administration-masterclass-module-7-network-management",label:"Linux Administration Masterclass — Module 7: Network Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m07/p1/s1":{markdown:`## 1. Networking fundamentals

Before using Linux networking commands, understand how data travels between systems.

### 1.1 The TCP/IP networking model

| Layer       | Responsibility                          | Examples              |
| ----------- | --------------------------------------- | --------------------- |
| Application | Application protocols and data exchange | HTTP, HTTPS, DNS, SSH |
| Transport   | Process-to-process communication        | TCP, UDP              |
| Internet    | Addressing and routing across networks  | IPv4, IPv6, ICMP      |
| Link        | Local network delivery                  | Ethernet, Wi-Fi, ARP  |

A Linux application usually communicates using sockets.

For example, when a browser connects to a web server over HTTPS, the operating system uses DNS to determine the destination IP, selects a route, and uses TCP (or QUIC over UDP for HTTP/3) to exchange traffic.
`,html:`<h3 id="theory-1-networking-fundamentals">1. Networking fundamentals</h3><p>Before using Linux networking commands, understand how data travels between systems.</p>
<h4 id="theory-1-1-the-tcp-ip-networking-model">1.1 The TCP/IP networking model</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Layer</th>
<th>Responsibility</th>
<th>Examples</th>
</tr>
</thead>
<tbody><tr>
<td>Application</td>
<td>Application protocols and data exchange</td>
<td>HTTP, HTTPS, DNS, SSH</td>
</tr>
<tr>
<td>Transport</td>
<td>Process-to-process communication</td>
<td>TCP, UDP</td>
</tr>
<tr>
<td>Internet</td>
<td>Addressing and routing across networks</td>
<td>IPv4, IPv6, ICMP</td>
</tr>
<tr>
<td>Link</td>
<td>Local network delivery</td>
<td>Ethernet, Wi-Fi, ARP</td>
</tr>
</tbody></table>
</div>
<p>A Linux application usually communicates using sockets.</p>
<p>For example, when a browser connects to a web server over HTTPS, the operating system uses DNS to determine the destination IP, selects a route, and uses TCP (or QUIC over UDP for HTTP/3) to exchange traffic.</p>
`,headings:[{id:"theory-1-networking-fundamentals",label:"1. Networking fundamentals",depth:2},{id:"theory-1-1-the-tcp-ip-networking-model",label:"1.1 The TCP/IP networking model",depth:3}]},"m07/p1/s2":{markdown:`### 1.2 How a request reaches a server

| Request stage | Purpose |
| --- | --- |
| Client | For example, curl https://app.example.com |
| DNS resolution | Resolve the hostname to an IP address |
| Routing and network path | Select the next hop and forward packets |
| Firewalls and access controls | Host firewall, cloud controls and other filters |
| Linux application server | Listening socket and application process |

This is a simplified logical path. DNS is usually performed before the application connection, while firewall processing and routing occur at multiple points.
`,html:`<h3 id="theory-1-2-how-a-request-reaches-a-server">1.2 How a request reaches a server</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Request stage</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>Client</td>
<td>For example, curl <a href="https://app.example.com" target="_blank" rel="noopener noreferrer">https://app.example.com</a></td>
</tr>
<tr>
<td>DNS resolution</td>
<td>Resolve the hostname to an IP address</td>
</tr>
<tr>
<td>Routing and network path</td>
<td>Select the next hop and forward packets</td>
</tr>
<tr>
<td>Firewalls and access controls</td>
<td>Host firewall, cloud controls and other filters</td>
</tr>
<tr>
<td>Linux application server</td>
<td>Listening socket and application process</td>
</tr>
</tbody></table>
</div>
<p>This is a simplified logical path. DNS is usually performed before the application connection, while firewall processing and routing occur at multiple points.</p>
`,headings:[{id:"theory-1-2-how-a-request-reaches-a-server",label:"1.2 How a request reaches a server",depth:3}]},"m07/p1/s3":{markdown:`### 1.3 IP addresses

An IP address identifies a network interface or endpoint within an IP networking context.

IPv4 example:

\`\`\`text
192.168.10.25
\`\`\`

IPv6 example:

\`\`\`text
2001:db8:10::25
\`\`\`

IPv4 uses 32-bit addresses. IPv6 uses 128-bit addresses.
`,html:`<h3 id="theory-1-3-ip-addresses">1.3 IP addresses</h3><p>An IP address identifies a network interface or endpoint within an IP networking context.</p>
<p>IPv4 example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>192.168.10.25
</code></pre></figure>
<p>IPv6 example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>2001:db8:10::25
</code></pre></figure>
<p>IPv4 uses 32-bit addresses. IPv6 uses 128-bit addresses.</p>
`,headings:[{id:"theory-1-3-ip-addresses",label:"1.3 IP addresses",depth:3}]},"m07/p1/s4":{markdown:`### 1.4 Public vs private IPv4 addresses

Common private IPv4 ranges are:

| Range                         | CIDR             |
| ----------------------------- | ---------------- |
| 10.0.0.0 – 10.255.255.255     | \`10.0.0.0/8\`     |
| 172.16.0.0 – 172.31.255.255   | \`172.16.0.0/12\`  |
| 192.168.0.0 – 192.168.255.255 | \`192.168.0.0/16\` |

Private IPv4 addresses are not globally routed on the public internet. They typically require NAT or another network mechanism for outbound IPv4 internet access.

Not every address outside these ranges is publicly routable; several other address blocks are reserved for special purposes.
`,html:`<h3 id="theory-1-4-public-vs-private-ipv4-addresses">1.4 Public vs private IPv4 addresses</h3><p>Common private IPv4 ranges are:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Range</th>
<th>CIDR</th>
</tr>
</thead>
<tbody><tr>
<td>10.0.0.0 – 10.255.255.255</td>
<td><code>10.0.0.0/8</code></td>
</tr>
<tr>
<td>172.16.0.0 – 172.31.255.255</td>
<td><code>172.16.0.0/12</code></td>
</tr>
<tr>
<td>192.168.0.0 – 192.168.255.255</td>
<td><code>192.168.0.0/16</code></td>
</tr>
</tbody></table>
</div>
<p>Private IPv4 addresses are not globally routed on the public internet. They typically require NAT or another network mechanism for outbound IPv4 internet access.</p>
<p>Not every address outside these ranges is publicly routable; several other address blocks are reserved for special purposes.</p>
`,headings:[{id:"theory-1-4-public-vs-private-ipv4-addresses",label:"1.4 Public vs private IPv4 addresses",depth:3}]},"m07/p1/s5":{markdown:`### 1.5 CIDR and subnet masks

CIDR notation specifies the network prefix length.

Example:

\`\`\`text
192.168.10.25/24
\`\`\`

The \`/24\` means the first 24 bits are the network prefix.

For a conventional \`/24\` IPv4 subnet:

\`\`\`text
Network:       192.168.10.0
Subnet mask:   255.255.255.0
Host example:  192.168.10.25
Broadcast:     192.168.10.255
\`\`\`

In a traditional subnet, \`.1\` through \`.254\` are potential host addresses. Cloud providers may reserve additional addresses.
`,html:`<h3 id="theory-1-5-cidr-and-subnet-masks">1.5 CIDR and subnet masks</h3><p>CIDR notation specifies the network prefix length.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>192.168.10.25/24
</code></pre></figure>
<p>The <code>/24</code> means the first 24 bits are the network prefix.</p>
<p>For a conventional <code>/24</code> IPv4 subnet:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Network:       192.168.10.0
Subnet mask:   255.255.255.0
Host example:  192.168.10.25
Broadcast:     192.168.10.255
</code></pre></figure>
<p>In a traditional subnet, <code>.1</code> through <code>.254</code> are potential host addresses. Cloud providers may reserve additional addresses.</p>
`,headings:[{id:"theory-1-5-cidr-and-subnet-masks",label:"1.5 CIDR and subnet masks",depth:3}]},"m07/p1/s6":{markdown:`### 1.6 Subnet example: /24

| Property | Example value |
| --- | --- |
| IPv4 prefix length | /24 |
| Subnet mask | 255.255.255.0 |
| Total addresses | 256 |

Counts include network and broadcast addresses where applicable. Usable host counts depend on subnet type and provider reservations.
`,html:`<h3 id="theory-1-6-subnet-example-24">1.6 Subnet example: /24</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Property</th>
<th>Example value</th>
</tr>
</thead>
<tbody><tr>
<td>IPv4 prefix length</td>
<td>/24</td>
</tr>
<tr>
<td>Subnet mask</td>
<td>255.255.255.0</td>
</tr>
<tr>
<td>Total addresses</td>
<td>256</td>
</tr>
</tbody></table>
</div>
<p>Counts include network and broadcast addresses where applicable. Usable host counts depend on subnet type and provider reservations.</p>
`,headings:[{id:"theory-1-6-subnet-example-24",label:"1.6 Subnet example: /24",depth:3}]},"m07/p2/s1":{markdown:`## 2. Linux network interfaces

A network interface is an operating-system representation of a network connection or virtual network endpoint.

Examples:

\`\`\`text
eth0       Traditional Ethernet interface name
ens5       Predictable interface name
enp0s3     PCI-based predictable name
lo         Loopback interface
docker0    Docker bridge interface
veth...    Virtual Ethernet interface
tun0       Tunnel interface
\`\`\`

Interface names vary by distribution, hypervisor, and hardware.

### 2.1 Inspect interfaces

\`\`\`bash
ip link show
\`\`\`

Show IP addresses:

\`\`\`bash
ip addr show
\`\`\`

Short form:

\`\`\`bash
ip a
\`\`\`

Show only IPv4 addresses:

\`\`\`bash
ip -4 addr
\`\`\`

Show only IPv6 addresses:

\`\`\`bash
ip -6 addr
\`\`\`
`,html:`<h3 id="theory-2-linux-network-interfaces">2. Linux network interfaces</h3><p>A network interface is an operating-system representation of a network connection or virtual network endpoint.</p>
<p>Examples:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>eth0       Traditional Ethernet interface name
ens5       Predictable interface name
enp0s3     PCI-based predictable name
lo         Loopback interface
docker0    Docker bridge interface
veth...    Virtual Ethernet interface
tun0       Tunnel interface
</code></pre></figure>
<p>Interface names vary by distribution, hypervisor, and hardware.</p>
<h4 id="theory-2-1-inspect-interfaces">2.1 Inspect interfaces</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip link show
</code></pre></figure>
<p>Show IP addresses:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip addr show
</code></pre></figure>
<p>Short form:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip a
</code></pre></figure>
<p>Show only IPv4 addresses:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip -4 addr
</code></pre></figure>
<p>Show only IPv6 addresses:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip -6 addr
</code></pre></figure>
`,headings:[{id:"theory-2-linux-network-interfaces",label:"2. Linux network interfaces",depth:2},{id:"theory-2-1-inspect-interfaces",label:"2.1 Inspect interfaces",depth:3}]},"m07/p2/s2":{markdown:"### 2.2 Understand `ip addr` output\n\nIllustrative output:\n\n```text\n2: ens5: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 9001\n    link/ether 02:11:22:33:44:55\n    inet 10.0.1.25/24 scope global dynamic ens5\n```\n\n| Field        | Meaning                                       |\n| ------------ | --------------------------------------------- |\n| `ens5`       | Interface name                                |\n| `UP`         | Administratively enabled                      |\n| `LOWER_UP`   | Link-layer operational state                  |\n| `mtu`        | Maximum transmission unit                     |\n| `link/ether` | Ethernet MAC address                          |\n| `inet`       | IPv4 address                                  |\n| `/24`        | Prefix length                                 |\n| `dynamic`    | Address associated with dynamic configuration |\n",html:`<h3 id="theory-2-2-understand-ip-addr-output">2.2 Understand <code>ip addr</code> output</h3><p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>2: ens5: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 9001
    link/ether 02:11:22:33:44:55
    inet 10.0.1.25/24 scope global dynamic ens5
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>ens5</code></td>
<td>Interface name</td>
</tr>
<tr>
<td><code>UP</code></td>
<td>Administratively enabled</td>
</tr>
<tr>
<td><code>LOWER_UP</code></td>
<td>Link-layer operational state</td>
</tr>
<tr>
<td><code>mtu</code></td>
<td>Maximum transmission unit</td>
</tr>
<tr>
<td><code>link/ether</code></td>
<td>Ethernet MAC address</td>
</tr>
<tr>
<td><code>inet</code></td>
<td>IPv4 address</td>
</tr>
<tr>
<td><code>/24</code></td>
<td>Prefix length</td>
</tr>
<tr>
<td><code>dynamic</code></td>
<td>Address associated with dynamic configuration</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-2-2-understand-ip-addr-output",label:"2.2 Understand ip addr output",depth:3}]},"m07/p2/s3":{markdown:`### 2.3 Loopback interface

\`\`\`bash
ip addr show lo
\`\`\`

The IPv4 loopback address is commonly:

\`\`\`text
127.0.0.1
\`\`\`

IPv6 loopback:

\`\`\`text
::1
\`\`\`

A service bound only to \`127.0.0.1\` is not directly reachable through the host's external network interface.

This is a frequent cause of application connectivity problems.
`,html:`<h3 id="theory-2-3-loopback-interface">2.3 Loopback interface</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip addr show lo
</code></pre></figure>
<p>The IPv4 loopback address is commonly:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>127.0.0.1
</code></pre></figure>
<p>IPv6 loopback:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>::1
</code></pre></figure>
<p>A service bound only to <code>127.0.0.1</code> is not directly reachable through the host&#39;s external network interface.</p>
<p>This is a frequent cause of application connectivity problems.</p>
`,headings:[{id:"theory-2-3-loopback-interface",label:"2.3 Loopback interface",depth:3}]},"m07/p3/s1":{markdown:`## 3. Static IP vs DHCP

There are two common ways to configure IP addresses.

| Static IP                                    | DHCP                                    |
| -------------------------------------------- | --------------------------------------- |
| Explicitly configured                        | Assigned through DHCP                   |
| Predictable addressing                       | Centralized address allocation          |
| Requires careful network planning            | Convenient for general clients          |
| Useful for selected infrastructure endpoints | Common on cloud and enterprise networks |

### 3.1 DHCP fundamentals

DHCP commonly follows the DORA sequence:

| DHCP step | What happens |
| --- | --- |
| Discover | Client searches for DHCP servers |
| Offer | Server offers network configuration |
| Request | Client requests an offered configuration |
| Acknowledge | Server confirms the lease |

DHCP may supply an IP address, subnet mask, gateway, DNS servers, and other options.
`,html:`<h3 id="theory-3-static-ip-vs-dhcp">3. Static IP vs DHCP</h3><p>There are two common ways to configure IP addresses.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Static IP</th>
<th>DHCP</th>
</tr>
</thead>
<tbody><tr>
<td>Explicitly configured</td>
<td>Assigned through DHCP</td>
</tr>
<tr>
<td>Predictable addressing</td>
<td>Centralized address allocation</td>
</tr>
<tr>
<td>Requires careful network planning</td>
<td>Convenient for general clients</td>
</tr>
<tr>
<td>Useful for selected infrastructure endpoints</td>
<td>Common on cloud and enterprise networks</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-3-1-dhcp-fundamentals">3.1 DHCP fundamentals</h4><p>DHCP commonly follows the DORA sequence:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>DHCP step</th>
<th>What happens</th>
</tr>
</thead>
<tbody><tr>
<td>Discover</td>
<td>Client searches for DHCP servers</td>
</tr>
<tr>
<td>Offer</td>
<td>Server offers network configuration</td>
</tr>
<tr>
<td>Request</td>
<td>Client requests an offered configuration</td>
</tr>
<tr>
<td>Acknowledge</td>
<td>Server confirms the lease</td>
</tr>
</tbody></table>
</div>
<p>DHCP may supply an IP address, subnet mask, gateway, DNS servers, and other options.</p>
`,headings:[{id:"theory-3-static-ip-vs-dhcp",label:"3. Static IP vs DHCP",depth:2},{id:"theory-3-1-dhcp-fundamentals",label:"3.1 DHCP fundamentals",depth:3}]},"m07/p3/s2":{markdown:`### 3.2 Temporary IP configuration using \`ip\`

On a disposable VM with a known interface and network:

\`\`\`text
sudo ip addr add 192.168.10.50/24 dev eth0
\`\`\`

Bring interface up:

\`\`\`text
sudo ip link set eth0 up
\`\`\`

Remove that address:

\`\`\`text
sudo ip addr del 192.168.10.50/24 dev eth0
\`\`\`

These commands modify runtime kernel networking state. They do not necessarily persist after reboot or network-manager reconfiguration.

Never assign an address unless it belongs to the connected subnet and is available for use.
`,html:`<h3 id="theory-3-2-temporary-ip-configuration-using-ip">3.2 Temporary IP configuration using <code>ip</code></h3><p>On a disposable VM with a known interface and network:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ip addr add 192.168.10.50/24 dev eth0
</code></pre></figure>
<p>Bring interface up:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ip link set eth0 up
</code></pre></figure>
<p>Remove that address:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ip addr del 192.168.10.50/24 dev eth0
</code></pre></figure>
<p>These commands modify runtime kernel networking state. They do not necessarily persist after reboot or network-manager reconfiguration.</p>
<p>Never assign an address unless it belongs to the connected subnet and is available for use.</p>
`,headings:[{id:"theory-3-2-temporary-ip-configuration-using-ip",label:"3.2 Temporary IP configuration using ip",depth:3}]},"m07/p4/s1":{markdown:"## 4. `ifconfig` vs `ip`\n\n`ifconfig` is part of the older `net-tools` suite.\n\nThe modern `ip` command comes from `iproute2` and provides a more complete interface for Linux networking.\n\n### 4.1 Command comparison\n\n| Task                   | Older command        | Modern command          |\n| ---------------------- | -------------------- | ----------------------- |\n| Show addresses         | `ifconfig`           | `ip addr`               |\n| Show interfaces        | `ifconfig -a`        | `ip link`               |\n| Show routes            | `route -n`           | `ip route`              |\n| Enable interface       | `ifconfig eth0 up`   | `ip link set eth0 up`   |\n| Disable interface      | `ifconfig eth0 down` | `ip link set eth0 down` |\n| Show neighbors         | `arp -a`             | `ip neigh`              |\n| Show listening sockets | `netstat -tulnp`     | `ss -tulnp`             |\n",html:`<h3 id="theory-4-ifconfig-vs-ip">4. <code>ifconfig</code> vs <code>ip</code></h3><p><code>ifconfig</code> is part of the older <code>net-tools</code> suite.</p>
<p>The modern <code>ip</code> command comes from <code>iproute2</code> and provides a more complete interface for Linux networking.</p>
<h4 id="theory-4-1-command-comparison">4.1 Command comparison</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Task</th>
<th>Older command</th>
<th>Modern command</th>
</tr>
</thead>
<tbody><tr>
<td>Show addresses</td>
<td><code>ifconfig</code></td>
<td><code>ip addr</code></td>
</tr>
<tr>
<td>Show interfaces</td>
<td><code>ifconfig -a</code></td>
<td><code>ip link</code></td>
</tr>
<tr>
<td>Show routes</td>
<td><code>route -n</code></td>
<td><code>ip route</code></td>
</tr>
<tr>
<td>Enable interface</td>
<td><code>ifconfig eth0 up</code></td>
<td><code>ip link set eth0 up</code></td>
</tr>
<tr>
<td>Disable interface</td>
<td><code>ifconfig eth0 down</code></td>
<td><code>ip link set eth0 down</code></td>
</tr>
<tr>
<td>Show neighbors</td>
<td><code>arp -a</code></td>
<td><code>ip neigh</code></td>
</tr>
<tr>
<td>Show listening sockets</td>
<td><code>netstat -tulnp</code></td>
<td><code>ss -tulnp</code></td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-4-ifconfig-vs-ip",label:"4. ifconfig vs ip",depth:2},{id:"theory-4-1-command-comparison",label:"4.1 Command comparison",depth:3}]},"m07/p4/s2":{markdown:"### 4.2 Install legacy tools if needed\n\nUbuntu:\n\n```bash\nsudo apt install net-tools\n```\n\nAmazon Linux 2023:\n\n```bash\nsudo dnf install net-tools\n```\n\nFor new automation and troubleshooting, prefer `ip` and `ss`.\n",html:`<h3 id="theory-4-2-install-legacy-tools-if-needed">4.2 Install legacy tools if needed</h3><p>Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install net-tools
</code></pre></figure>
<p>Amazon Linux 2023:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install net-tools
</code></pre></figure>
<p>For new automation and troubleshooting, prefer <code>ip</code> and <code>ss</code>.</p>
`,headings:[{id:"theory-4-2-install-legacy-tools-if-needed",label:"4.2 Install legacy tools if needed",depth:3}]},"m07/p4/s3":{markdown:`### 4.3 Important \`ip\` subcommands

\`\`\`bash
ip addr
ip link
ip route
ip rule
ip neigh
ip -s link
\`\`\`

\`ip -s link\` shows interface counters, including errors and drops.
`,html:`<h3 id="theory-4-3-important-ip-subcommands">4.3 Important <code>ip</code> subcommands</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip addr
ip link
ip route
ip rule
ip neigh
ip -s link
</code></pre></figure>
<p><code>ip -s link</code> shows interface counters, including errors and drops.</p>
`,headings:[{id:"theory-4-3-important-ip-subcommands",label:"4.3 Important ip subcommands",depth:3}]},"m07/p5/s1":{markdown:`## 5. Ubuntu networking with Netplan

Netplan is a network configuration system used on many Ubuntu installations.

It reads YAML configuration and generates configuration for a backend such as \`systemd-networkd\` or NetworkManager.

### 5.1 Netplan architecture

| Configuration layer | Role |
| --- | --- |
| Netplan YAML | /etc/netplan/*.yaml |
| Renderer selection | Selects a backend |
| systemd-networkd | Common on servers |
| NetworkManager | Common on desktops |
`,html:`<h3 id="theory-5-ubuntu-networking-with-netplan">5. Ubuntu networking with Netplan</h3><p>Netplan is a network configuration system used on many Ubuntu installations.</p>
<p>It reads YAML configuration and generates configuration for a backend such as <code>systemd-networkd</code> or NetworkManager.</p>
<h4 id="theory-5-1-netplan-architecture">5.1 Netplan architecture</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Configuration layer</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>Netplan YAML</td>
<td>/etc/netplan/*.yaml</td>
</tr>
<tr>
<td>Renderer selection</td>
<td>Selects a backend</td>
</tr>
<tr>
<td>systemd-networkd</td>
<td>Common on servers</td>
</tr>
<tr>
<td>NetworkManager</td>
<td>Common on desktops</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-5-ubuntu-networking-with-netplan",label:"5. Ubuntu networking with Netplan",depth:2},{id:"theory-5-1-netplan-architecture",label:"5.1 Netplan architecture",depth:3}]},"m07/p5/s2":{markdown:"### 5.2 Inspect Netplan configuration\n\n```bash\nls -l /etc/netplan/\n```\n\nInspect files:\n\n```bash\nsudo cat /etc/netplan/*.yaml\n```\n",html:`<h3 id="theory-5-2-inspect-netplan-configuration">5.2 Inspect Netplan configuration</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /etc/netplan/
</code></pre></figure>
<p>Inspect files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo cat /etc/netplan/*.yaml
</code></pre></figure>
`,headings:[{id:"theory-5-2-inspect-netplan-configuration",label:"5.2 Inspect Netplan configuration",depth:3}]},"m07/p5/s3":{markdown:`### 5.3 DHCP example

\`\`\`yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    ens5:
      dhcp4: true
\`\`\`

This is an illustrative configuration. Replace \`ens5\` with the actual interface name.
`,html:`<h3 id="theory-5-3-dhcp-example">5.3 DHCP example</h3><figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>network:
  version: 2
  renderer: networkd
  ethernets:
    ens5:
      dhcp4: true
</code></pre></figure>
<p>This is an illustrative configuration. Replace <code>ens5</code> with the actual interface name.</p>
`,headings:[{id:"theory-5-3-dhcp-example",label:"5.3 DHCP example",depth:3}]},"m07/p5/s4":{markdown:`### 5.4 Static IPv4 example

\`\`\`yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    ens5:
      dhcp4: false
      addresses:
        - 192.168.10.50/24
      routes:
        - to: default
          via: 192.168.10.1
      nameservers:
        addresses:
          - 192.168.10.10
          - 1.1.1.1
\`\`\`

The address, gateway, and DNS settings must be valid for the actual network. Do not copy these values into an EC2 instance.
`,html:`<h3 id="theory-5-4-static-ipv4-example">5.4 Static IPv4 example</h3><figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>network:
  version: 2
  renderer: networkd
  ethernets:
    ens5:
      dhcp4: false
      addresses:
        - 192.168.10.50/24
      routes:
        - to: default
          via: 192.168.10.1
      nameservers:
        addresses:
          - 192.168.10.10
          - 1.1.1.1
</code></pre></figure>
<p>The address, gateway, and DNS settings must be valid for the actual network. Do not copy these values into an EC2 instance.</p>
`,headings:[{id:"theory-5-4-static-ipv4-example",label:"5.4 Static IPv4 example",depth:3}]},"m07/p5/s5":{markdown:`### 5.5 Validate and apply

Check configuration:

\`\`\`bash
sudo netplan generate
\`\`\`

On a remote server, prefer:

\`\`\`text
sudo netplan try
\`\`\`

This attempts to apply changes with a confirmation/rollback mechanism.

After verifying connectivity, changes can be applied using:

\`\`\`text
sudo netplan apply
\`\`\`

**Important:** Even \`netplan try\` is not a substitute for out-of-band recovery access. Cloud-init or other configuration tools may also manage networking and overwrite manual changes.
`,html:`<h3 id="theory-5-5-validate-and-apply">5.5 Validate and apply</h3><p>Check configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo netplan generate
</code></pre></figure>
<p>On a remote server, prefer:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo netplan try
</code></pre></figure>
<p>This attempts to apply changes with a confirmation/rollback mechanism.</p>
<p>After verifying connectivity, changes can be applied using:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo netplan apply
</code></pre></figure>
<p><strong>Important:</strong> Even <code>netplan try</code> is not a substitute for out-of-band recovery access. Cloud-init or other configuration tools may also manage networking and overwrite manual changes.</p>
`,headings:[{id:"theory-5-5-validate-and-apply",label:"5.5 Validate and apply",depth:3}]},"m07/p6/s1":{markdown:`## 6. NetworkManager and \`nmcli\`

NetworkManager is a service that manages network connections and device configuration.

It is common on desktop Linux and many RHEL-family systems.

### 6.1 Check NetworkManager

\`\`\`bash
systemctl status NetworkManager
\`\`\`

Show devices:

\`\`\`bash
nmcli device status
\`\`\`

Show connections:

\`\`\`bash
nmcli connection show
\`\`\`
`,html:`<h3 id="theory-6-networkmanager-and-nmcli">6. NetworkManager and <code>nmcli</code></h3><p>NetworkManager is a service that manages network connections and device configuration.</p>
<p>It is common on desktop Linux and many RHEL-family systems.</p>
<h4 id="theory-6-1-check-networkmanager">6.1 Check NetworkManager</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status NetworkManager
</code></pre></figure>
<p>Show devices:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nmcli device status
</code></pre></figure>
<p>Show connections:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nmcli connection show
</code></pre></figure>
`,headings:[{id:"theory-6-networkmanager-and-nmcli",label:"6. NetworkManager and nmcli",depth:2},{id:"theory-6-1-check-networkmanager",label:"6.1 Check NetworkManager",depth:3}]},"m07/p6/s2":{markdown:`### 6.2 Understand devices vs connections

A **device** is an interface such as \`ens5\`.

A **connection profile** is a saved configuration that NetworkManager can activate on a device.

One device may have multiple connection profiles, although normally only an appropriate active configuration is applied at a time.
`,html:`<h3 id="theory-6-2-understand-devices-vs-connections">6.2 Understand devices vs connections</h3><p>A <strong>device</strong> is an interface such as <code>ens5</code>.</p>
<p>A <strong>connection profile</strong> is a saved configuration that NetworkManager can activate on a device.</p>
<p>One device may have multiple connection profiles, although normally only an appropriate active configuration is applied at a time.</p>
`,headings:[{id:"theory-6-2-understand-devices-vs-connections",label:"6.2 Understand devices vs connections",depth:3}]},"m07/p6/s3":{markdown:'### 6.3 Inspect a connection\n\n```bash\nnmcli connection show "System eth0"\n```\n\nReplace the example name with an actual profile from:\n\n```bash\nnmcli connection show\n```\n',html:`<h3 id="theory-6-3-inspect-a-connection">6.3 Inspect a connection</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nmcli connection show &quot;System eth0&quot;
</code></pre></figure>
<p>Replace the example name with an actual profile from:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nmcli connection show
</code></pre></figure>
`,headings:[{id:"theory-6-3-inspect-a-connection",label:"6.3 Inspect a connection",depth:3}]},"m07/p6/s4":{markdown:`### 6.4 Configure DHCP

For an appropriate test connection:

\`\`\`text
sudo nmcli connection modify "lab-connection" \\
  ipv4.method auto
\`\`\`

Activate the changed profile:

\`\`\`text
sudo nmcli connection up "lab-connection"
\`\`\`
`,html:`<h3 id="theory-6-4-configure-dhcp">6.4 Configure DHCP</h3><p>For an appropriate test connection:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nmcli connection modify &quot;lab-connection&quot; \\
  ipv4.method auto
</code></pre></figure>
<p>Activate the changed profile:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nmcli connection up &quot;lab-connection&quot;
</code></pre></figure>
`,headings:[{id:"theory-6-4-configure-dhcp",label:"6.4 Configure DHCP",depth:3}]},"m07/p6/s5":{markdown:`### 6.5 Configure static IPv4

On an isolated test VM:

\`\`\`text
sudo nmcli connection modify "lab-connection" \\
  ipv4.method manual \\
  ipv4.addresses 192.168.10.50/24 \\
  ipv4.gateway 192.168.10.1 \\
  ipv4.dns "192.168.10.10 1.1.1.1"
\`\`\`

Activate:

\`\`\`text
sudo nmcli connection up "lab-connection"
\`\`\`

This can disrupt SSH connectivity if applied to the active remote management interface.
`,html:`<h3 id="theory-6-5-configure-static-ipv4">6.5 Configure static IPv4</h3><p>On an isolated test VM:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nmcli connection modify &quot;lab-connection&quot; \\
  ipv4.method manual \\
  ipv4.addresses 192.168.10.50/24 \\
  ipv4.gateway 192.168.10.1 \\
  ipv4.dns &quot;192.168.10.10 1.1.1.1&quot;
</code></pre></figure>
<p>Activate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nmcli connection up &quot;lab-connection&quot;
</code></pre></figure>
<p>This can disrupt SSH connectivity if applied to the active remote management interface.</p>
`,headings:[{id:"theory-6-5-configure-static-ipv4",label:"6.5 Configure static IPv4",depth:3}]},"m07/p6/s6":{markdown:"### 6.6 Netplan vs NetworkManager\n\n| Netplan                                          | NetworkManager                             |\n| ------------------------------------------------ | ------------------------------------------ |\n| Declarative YAML configuration frontend          | Network management service                 |\n| Can generate configuration for multiple backends | Manages device and connection state        |\n| Common on Ubuntu servers                         | Common on desktops and RHEL-family systems |\n| Commands: `netplan generate`, `try`, `apply`     | Commands: `nmcli`, `nmtui`                 |\n\nThey are not always alternatives. Netplan can use NetworkManager as its backend.\n",html:`<h3 id="theory-6-6-netplan-vs-networkmanager">6.6 Netplan vs NetworkManager</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Netplan</th>
<th>NetworkManager</th>
</tr>
</thead>
<tbody><tr>
<td>Declarative YAML configuration frontend</td>
<td>Network management service</td>
</tr>
<tr>
<td>Can generate configuration for multiple backends</td>
<td>Manages device and connection state</td>
</tr>
<tr>
<td>Common on Ubuntu servers</td>
<td>Common on desktops and RHEL-family systems</td>
</tr>
<tr>
<td>Commands: <code>netplan generate</code>, <code>try</code>, <code>apply</code></td>
<td>Commands: <code>nmcli</code>, <code>nmtui</code></td>
</tr>
</tbody></table>
</div>
<p>They are not always alternatives. Netplan can use NetworkManager as its backend.</p>
`,headings:[{id:"theory-6-6-netplan-vs-networkmanager",label:"6.6 Netplan vs NetworkManager",depth:3}]},"m07/p7/s1":{markdown:`## 7. DNS configuration and \`/etc/resolv.conf\`

DNS translates domain names into records such as IPv4 and IPv6 addresses.

Example:

\`\`\`text
app.example.com → 203.0.113.20
\`\`\`

The address above is reserved for documentation.

### 7.1 DNS resolution process

| Resolution stage | Action |
| --- | --- |
| Application | Requests address information for app.example.com |
| Name-resolution layer | Consults NSS policy, local sources and configured resolvers |
| DNS resolver | Queries cache or upstream DNS infrastructure |
| DNS response | Returns A, AAAA or other records |
| Application | Uses the returned address to initiate a connection |

Actual behavior depends on the application, resolver library, \`/etc/nsswitch.conf\`, caching, and configured DNS infrastructure.
`,html:`<h3 id="theory-7-dns-configuration-and-etc-resolv-conf">7. DNS configuration and <code>/etc/resolv.conf</code></h3><p>DNS translates domain names into records such as IPv4 and IPv6 addresses.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>app.example.com → 203.0.113.20
</code></pre></figure>
<p>The address above is reserved for documentation.</p>
<h4 id="theory-7-1-dns-resolution-process">7.1 DNS resolution process</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Resolution stage</th>
<th>Action</th>
</tr>
</thead>
<tbody><tr>
<td>Application</td>
<td>Requests address information for app.example.com</td>
</tr>
<tr>
<td>Name-resolution layer</td>
<td>Consults NSS policy, local sources and configured resolvers</td>
</tr>
<tr>
<td>DNS resolver</td>
<td>Queries cache or upstream DNS infrastructure</td>
</tr>
<tr>
<td>DNS response</td>
<td>Returns A, AAAA or other records</td>
</tr>
<tr>
<td>Application</td>
<td>Uses the returned address to initiate a connection</td>
</tr>
</tbody></table>
</div>
<p>Actual behavior depends on the application, resolver library, <code>/etc/nsswitch.conf</code>, caching, and configured DNS infrastructure.</p>
`,headings:[{id:"theory-7-dns-configuration-and-etc-resolv-conf",label:"7. DNS configuration and /etc/resolv.conf",depth:2},{id:"theory-7-1-dns-resolution-process",label:"7.1 DNS resolution process",depth:3}]},"m07/p7/s2":{markdown:"### 7.2 Inspect `/etc/resolv.conf`\n\n```bash\ncat /etc/resolv.conf\n```\n\nExample:\n\n```text\nnameserver 127.0.0.53\nsearch example.internal\n```\n\n`127.0.0.53` is commonly the local `systemd-resolved` stub resolver address.\n\nIt does not mean that an external DNS server is listening on that address.\n",html:`<h3 id="theory-7-2-inspect-etc-resolv-conf">7.2 Inspect <code>/etc/resolv.conf</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/resolv.conf
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nameserver 127.0.0.53
search example.internal
</code></pre></figure>
<p><code>127.0.0.53</code> is commonly the local <code>systemd-resolved</code> stub resolver address.</p>
<p>It does not mean that an external DNS server is listening on that address.</p>
`,headings:[{id:"theory-7-2-inspect-etc-resolv-conf",label:"7.2 Inspect /etc/resolv.conf",depth:3}]},"m07/p7/s3":{markdown:"### 7.3 Inspect DNS configuration\n\n```bash\nresolvectl status\n```\n\nOn systems using `systemd-resolved`, this shows per-link and global DNS settings.\n\nInspect the resolver configuration link:\n\n```bash\nls -l /etc/resolv.conf\n```\n\n**Important:** `/etc/resolv.conf` may be generated by NetworkManager, systemd-resolved, DHCP, or cloud-init. Direct edits may be overwritten.\n",html:`<h3 id="theory-7-3-inspect-dns-configuration">7.3 Inspect DNS configuration</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>resolvectl status
</code></pre></figure>
<p>On systems using <code>systemd-resolved</code>, this shows per-link and global DNS settings.</p>
<p>Inspect the resolver configuration link:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /etc/resolv.conf
</code></pre></figure>
<p><strong>Important:</strong> <code>/etc/resolv.conf</code> may be generated by NetworkManager, systemd-resolved, DHCP, or cloud-init. Direct edits may be overwritten.</p>
`,headings:[{id:"theory-7-3-inspect-dns-configuration",label:"7.3 Inspect DNS configuration",depth:3}]},"m07/p7/s4":{markdown:`### 7.4 DNS record types

| Record | Purpose                        |
| ------ | ------------------------------ |
| A      | Hostname to IPv4 address       |
| AAAA   | Hostname to IPv6 address       |
| CNAME  | Alias to another DNS name      |
| MX     | Mail exchange                  |
| TXT    | Text metadata and verification |
| NS     | Authoritative name servers     |
| SOA    | Zone authority information     |
| PTR    | Reverse DNS mapping            |
`,html:`<h3 id="theory-7-4-dns-record-types">7.4 DNS record types</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Record</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td>Hostname to IPv4 address</td>
</tr>
<tr>
<td>AAAA</td>
<td>Hostname to IPv6 address</td>
</tr>
<tr>
<td>CNAME</td>
<td>Alias to another DNS name</td>
</tr>
<tr>
<td>MX</td>
<td>Mail exchange</td>
</tr>
<tr>
<td>TXT</td>
<td>Text metadata and verification</td>
</tr>
<tr>
<td>NS</td>
<td>Authoritative name servers</td>
</tr>
<tr>
<td>SOA</td>
<td>Zone authority information</td>
</tr>
<tr>
<td>PTR</td>
<td>Reverse DNS mapping</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-7-4-dns-record-types",label:"7.4 DNS record types",depth:3}]},"m07/p7/s5":{markdown:"### 7.5 `dig`\n\nQuery a domain:\n\n```bash\ndig example.com\n```\n\nQuery only the address:\n\n```bash\ndig +short example.com\n```\n\nQuery a specific record:\n\n```bash\ndig example.com MX\n```\n\nQuery a specific resolver:\n\n```bash\ndig @1.1.1.1 example.com\n```\n\nTrace DNS delegation:\n\n```bash\ndig +trace example.com\n```\n",html:`<h3 id="theory-7-5-dig">7.5 <code>dig</code></h3><p>Query a domain:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig example.com
</code></pre></figure>
<p>Query only the address:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig +short example.com
</code></pre></figure>
<p>Query a specific record:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig example.com MX
</code></pre></figure>
<p>Query a specific resolver:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig @1.1.1.1 example.com
</code></pre></figure>
<p>Trace DNS delegation:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig +trace example.com
</code></pre></figure>
`,headings:[{id:"theory-7-5-dig",label:"7.5 dig",depth:3}]},"m07/p7/s6":{markdown:"### 7.6 `nslookup` and `host`\n\n```bash\nnslookup example.com\n```\n\n```bash\nhost example.com\n```\n",html:`<h3 id="theory-7-6-nslookup-and-host">7.6 <code>nslookup</code> and <code>host</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nslookup example.com
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>host example.com
</code></pre></figure>
`,headings:[{id:"theory-7-6-nslookup-and-host",label:"7.6 nslookup and host",depth:3}]},"m07/p7/s7":{markdown:"### 7.7 `getent` vs `dig`\n\n```bash\ngetent ahosts example.com\n```\n\n`getent` uses the system's configured name-service mechanisms, making it useful for diagnosing what applications using the standard resolver path may see.\n\n`dig` performs DNS queries directly and may produce different results.\n\nFor example, an entry in `/etc/hosts` may affect `getent` but not `dig`.\n",html:`<h3 id="theory-7-7-getent-vs-dig">7.7 <code>getent</code> vs <code>dig</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent ahosts example.com
</code></pre></figure>
<p><code>getent</code> uses the system&#39;s configured name-service mechanisms, making it useful for diagnosing what applications using the standard resolver path may see.</p>
<p><code>dig</code> performs DNS queries directly and may produce different results.</p>
<p>For example, an entry in <code>/etc/hosts</code> may affect <code>getent</code> but not <code>dig</code>.</p>
`,headings:[{id:"theory-7-7-getent-vs-dig",label:"7.7 getent vs dig",depth:3}]},"m07/p7/s8":{markdown:`### 7.8 \`/etc/hosts\`

Inspect:

\`\`\`bash
cat /etc/hosts
\`\`\`

Example:

\`\`\`text
127.0.0.1 localhost
192.168.10.20 app.internal
\`\`\`

Local hosts-file entries can override or supplement DNS resolution according to the configured name-service order.
`,html:`<h3 id="theory-7-8-etc-hosts">7.8 <code>/etc/hosts</code></h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/hosts
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>127.0.0.1 localhost
192.168.10.20 app.internal
</code></pre></figure>
<p>Local hosts-file entries can override or supplement DNS resolution according to the configured name-service order.</p>
`,headings:[{id:"theory-7-8-etc-hosts",label:"7.8 /etc/hosts",depth:3}]},"m07/p8/s1":{markdown:`## 8. Linux routing tables

A routing table tells the kernel where to send packets for a given destination.

### 8.1 Inspect routes

\`\`\`bash
ip route
\`\`\`

Illustrative output:

\`\`\`text
default via 192.168.10.1 dev eth0
192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.50
\`\`\`

Interpretation:

- \`default\` is the route used when no more specific route matches.
- \`via 192.168.10.1\` identifies a next-hop gateway.
- \`dev eth0\` identifies the outgoing interface.
- \`src 192.168.10.50\` is the preferred source address for that route.
`,html:`<h3 id="theory-8-linux-routing-tables">8. Linux routing tables</h3><p>A routing table tells the kernel where to send packets for a given destination.</p>
<h4 id="theory-8-1-inspect-routes">8.1 Inspect routes</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip route
</code></pre></figure>
<p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>default via 192.168.10.1 dev eth0
192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.50
</code></pre></figure>
<p>Interpretation:</p>
<ul>
<li><code>default</code> is the route used when no more specific route matches.</li>
<li><code>via 192.168.10.1</code> identifies a next-hop gateway.</li>
<li><code>dev eth0</code> identifies the outgoing interface.</li>
<li><code>src 192.168.10.50</code> is the preferred source address for that route.</li>
</ul>
`,headings:[{id:"theory-8-linux-routing-tables",label:"8. Linux routing tables",depth:2},{id:"theory-8-1-inspect-routes",label:"8.1 Inspect routes",depth:3}]},"m07/p8/s2":{markdown:`### 8.2 Longest-prefix match

Linux generally chooses the most specific matching route, subject to routing policy and table selection.

For example:

| Destination route | Prefix                    |
| ----------------- | ------------------------- |
| \`0.0.0.0/0\`       | Default                   |
| \`10.0.0.0/8\`      | Broad private network     |
| \`10.1.0.0/16\`     | More specific             |
| \`10.1.2.0/24\`     | Most specific among these |

For destination \`10.1.2.50\`, the \`/24\` route wins if the routes are in the applicable routing table and no policy changes the selection.
`,html:`<h3 id="theory-8-2-longest-prefix-match">8.2 Longest-prefix match</h3><p>Linux generally chooses the most specific matching route, subject to routing policy and table selection.</p>
<p>For example:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Destination route</th>
<th>Prefix</th>
</tr>
</thead>
<tbody><tr>
<td><code>0.0.0.0/0</code></td>
<td>Default</td>
</tr>
<tr>
<td><code>10.0.0.0/8</code></td>
<td>Broad private network</td>
</tr>
<tr>
<td><code>10.1.0.0/16</code></td>
<td>More specific</td>
</tr>
<tr>
<td><code>10.1.2.0/24</code></td>
<td>Most specific among these</td>
</tr>
</tbody></table>
</div>
<p>For destination <code>10.1.2.50</code>, the <code>/24</code> route wins if the routes are in the applicable routing table and no policy changes the selection.</p>
`,headings:[{id:"theory-8-2-longest-prefix-match",label:"8.2 Longest-prefix match",depth:3}]},"m07/p8/s3":{markdown:`### 8.3 Find the route to a destination

\`\`\`bash
ip route get 8.8.8.8
\`\`\`

Example:

\`\`\`text
8.8.8.8 via 192.168.10.1 dev eth0 src 192.168.10.50
\`\`\`

This is one of the most useful commands for diagnosing incorrect routing.
`,html:`<h3 id="theory-8-3-find-the-route-to-a-destination">8.3 Find the route to a destination</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip route get 8.8.8.8
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>8.8.8.8 via 192.168.10.1 dev eth0 src 192.168.10.50
</code></pre></figure>
<p>This is one of the most useful commands for diagnosing incorrect routing.</p>
`,headings:[{id:"theory-8-3-find-the-route-to-a-destination",label:"8.3 Find the route to a destination",depth:3}]},"m07/p8/s4":{markdown:`### 8.4 Add a temporary route

On a disposable lab VM:

\`\`\`text
sudo ip route add 10.20.0.0/16 via 192.168.10.1
\`\`\`

Remove:

\`\`\`text
sudo ip route del 10.20.0.0/16 via 192.168.10.1
\`\`\`

These changes are usually temporary and may be overwritten by the network configuration manager.
`,html:`<h3 id="theory-8-4-add-a-temporary-route">8.4 Add a temporary route</h3><p>On a disposable lab VM:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ip route add 10.20.0.0/16 via 192.168.10.1
</code></pre></figure>
<p>Remove:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ip route del 10.20.0.0/16 via 192.168.10.1
</code></pre></figure>
<p>These changes are usually temporary and may be overwritten by the network configuration manager.</p>
`,headings:[{id:"theory-8-4-add-a-temporary-route",label:"8.4 Add a temporary route",depth:3}]},"m07/p8/s5":{markdown:`### 8.5 Default gateway

The default gateway is the next-hop router used for destinations not covered by a more specific route.

A host can communicate with devices on its local subnet without using its default gateway, provided the link-layer configuration and network are functioning correctly.
`,html:`<h3 id="theory-8-5-default-gateway">8.5 Default gateway</h3><p>The default gateway is the next-hop router used for destinations not covered by a more specific route.</p>
<p>A host can communicate with devices on its local subnet without using its default gateway, provided the link-layer configuration and network are functioning correctly.</p>
`,headings:[{id:"theory-8-5-default-gateway",label:"8.5 Default gateway",depth:3}]},"m07/p8/s6":{markdown:`### 8.6 Advanced routing: policy routing

Linux supports multiple routing tables and rules.

Inspect:

\`\`\`bash
ip rule show
\`\`\`

Show all route tables:

\`\`\`bash
ip route show table all
\`\`\`

Policy routing is useful for multi-homed hosts, VPNs, multiple uplinks, and source-based routing.
`,html:`<h3 id="theory-8-6-advanced-routing-policy-routing">8.6 Advanced routing: policy routing</h3><p>Linux supports multiple routing tables and rules.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip rule show
</code></pre></figure>
<p>Show all route tables:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip route show table all
</code></pre></figure>
<p>Policy routing is useful for multi-homed hosts, VPNs, multiple uplinks, and source-based routing.</p>
`,headings:[{id:"theory-8-6-advanced-routing-policy-routing",label:"8.6 Advanced routing: policy routing",depth:3}]},"m07/p9/s1":{markdown:`## 9. TCP, UDP, ports and listening sockets

A process can listen for network connections on a specific address and port.

Examples:

| Protocol   | Common port                  |
| ---------- | ---------------------------- |
| SSH        | TCP 22                       |
| HTTP       | TCP 80                       |
| HTTPS      | TCP 443; HTTP/3 uses UDP 443 |
| DNS        | UDP/TCP 53                   |
| PostgreSQL | TCP 5432                     |
| MySQL      | TCP 3306                     |
| Redis      | TCP 6379                     |

A port number identifies a transport-layer endpoint; it does not guarantee which application is using it.

### 9.1 TCP vs UDP

| TCP                                   | UDP                                |
| ------------------------------------- | ---------------------------------- |
| Connection-oriented                   | Connectionless                     |
| Reliable ordered byte stream          | Datagram-oriented                  |
| Retransmission and congestion control | No built-in reliability guarantees |
| Common for SSH, HTTP/1.1, HTTP/2      | Common for DNS, streaming and QUIC |
`,html:`<h3 id="theory-9-tcp-udp-ports-and-listening-sockets">9. TCP, UDP, ports and listening sockets</h3><p>A process can listen for network connections on a specific address and port.</p>
<p>Examples:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Protocol</th>
<th>Common port</th>
</tr>
</thead>
<tbody><tr>
<td>SSH</td>
<td>TCP 22</td>
</tr>
<tr>
<td>HTTP</td>
<td>TCP 80</td>
</tr>
<tr>
<td>HTTPS</td>
<td>TCP 443; HTTP/3 uses UDP 443</td>
</tr>
<tr>
<td>DNS</td>
<td>UDP/TCP 53</td>
</tr>
<tr>
<td>PostgreSQL</td>
<td>TCP 5432</td>
</tr>
<tr>
<td>MySQL</td>
<td>TCP 3306</td>
</tr>
<tr>
<td>Redis</td>
<td>TCP 6379</td>
</tr>
</tbody></table>
</div>
<p>A port number identifies a transport-layer endpoint; it does not guarantee which application is using it.</p>
<h4 id="theory-9-1-tcp-vs-udp">9.1 TCP vs UDP</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>TCP</th>
<th>UDP</th>
</tr>
</thead>
<tbody><tr>
<td>Connection-oriented</td>
<td>Connectionless</td>
</tr>
<tr>
<td>Reliable ordered byte stream</td>
<td>Datagram-oriented</td>
</tr>
<tr>
<td>Retransmission and congestion control</td>
<td>No built-in reliability guarantees</td>
</tr>
<tr>
<td>Common for SSH, HTTP/1.1, HTTP/2</td>
<td>Common for DNS, streaming and QUIC</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-9-tcp-udp-ports-and-listening-sockets",label:"9. TCP, UDP, ports and listening sockets",depth:2},{id:"theory-9-1-tcp-vs-udp",label:"9.1 TCP vs UDP",depth:3}]},"m07/p9/s2":{markdown:"### 9.2 Inspect listening ports with `ss`\n\n```bash\nsudo ss -tulnp\n```\n\nOptions:\n\n- `-t`: TCP\n- `-u`: UDP\n- `-l`: Listening sockets\n- `-n`: Numeric addresses and ports\n- `-p`: Associated processes\n\nCheck port 8000:\n\n```bash\nsudo ss -lntp '( sport = :8000 )'\n```\n",html:`<h3 id="theory-9-2-inspect-listening-ports-with-ss">9.2 Inspect listening ports with <code>ss</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -tulnp
</code></pre></figure>
<p>Options:</p>
<ul>
<li><code>-t</code>: TCP</li>
<li><code>-u</code>: UDP</li>
<li><code>-l</code>: Listening sockets</li>
<li><code>-n</code>: Numeric addresses and ports</li>
<li><code>-p</code>: Associated processes</li>
</ul>
<p>Check port 8000:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -lntp &#39;( sport = :8000 )&#39;
</code></pre></figure>
`,headings:[{id:"theory-9-2-inspect-listening-ports-with-ss",label:"9.2 Inspect listening ports with ss",depth:3}]},"m07/p9/s3":{markdown:`### 9.3 Binding to loopback vs all interfaces

A service bound to:

\`\`\`text
127.0.0.1:8000
\`\`\`

accepts IPv4 connections through loopback.

A service bound to:

\`\`\`text
0.0.0.0:8000
\`\`\`

listens on all IPv4 addresses in its network namespace, subject to other network and firewall controls.

Binding to all interfaces does not automatically make a service publicly reachable.
`,html:`<h3 id="theory-9-3-binding-to-loopback-vs-all-interfaces">9.3 Binding to loopback vs all interfaces</h3><p>A service bound to:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>127.0.0.1:8000
</code></pre></figure>
<p>accepts IPv4 connections through loopback.</p>
<p>A service bound to:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>0.0.0.0:8000
</code></pre></figure>
<p>listens on all IPv4 addresses in its network namespace, subject to other network and firewall controls.</p>
<p>Binding to all interfaces does not automatically make a service publicly reachable.</p>
`,headings:[{id:"theory-9-3-binding-to-loopback-vs-all-interfaces",label:"9.3 Binding to loopback vs all interfaces",depth:3}]},"m07/p9/s4":{markdown:"### 9.4 Check a TCP connection\n\n```bash\nnc -vz example.com 443\n```\n\nOr:\n\n```bash\ncurl -v https://example.com\n```\n\n`curl` provides additional information about DNS resolution, TLS negotiation, HTTP responses, and connection failures.\n",html:`<h3 id="theory-9-4-check-a-tcp-connection">9.4 Check a TCP connection</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nc -vz example.com 443
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -v https://example.com
</code></pre></figure>
<p><code>curl</code> provides additional information about DNS resolution, TLS negotiation, HTTP responses, and connection failures.</p>
`,headings:[{id:"theory-9-4-check-a-tcp-connection",label:"9.4 Check a TCP connection",depth:3}]},"m07/p10/s1":{markdown:`## 10. Linux firewall architecture

A firewall controls network traffic according to defined rules.

Linux uses the Netfilter framework for packet filtering, NAT, and related packet processing.

Modern Linux systems commonly use nftables as the underlying packet-filtering system, although iptables interfaces and compatibility layers remain widely used.

### 10.1 Firewall architecture

| Firewall layer | Role |
| --- | --- |
| Administrative interface | UFW, firewalld, iptables or nft |
| Rules and policy | Allow, reject, drop, NAT and connection tracking |
| Linux kernel Netfilter | Processes packets at networking hooks |
`,html:`<h3 id="theory-10-linux-firewall-architecture">10. Linux firewall architecture</h3><p>A firewall controls network traffic according to defined rules.</p>
<p>Linux uses the Netfilter framework for packet filtering, NAT, and related packet processing.</p>
<p>Modern Linux systems commonly use nftables as the underlying packet-filtering system, although iptables interfaces and compatibility layers remain widely used.</p>
<h4 id="theory-10-1-firewall-architecture">10.1 Firewall architecture</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Firewall layer</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>Administrative interface</td>
<td>UFW, firewalld, iptables or nft</td>
</tr>
<tr>
<td>Rules and policy</td>
<td>Allow, reject, drop, NAT and connection tracking</td>
</tr>
<tr>
<td>Linux kernel Netfilter</td>
<td>Processes packets at networking hooks</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-10-linux-firewall-architecture",label:"10. Linux firewall architecture",depth:2},{id:"theory-10-1-firewall-architecture",label:"10.1 Firewall architecture",depth:3}]},"m07/p10/s2":{markdown:"### 10.2 Stateful firewalls\n\nStateful firewalls track connection state.\n\nFor example, a firewall can allow outbound TCP connections and permit the corresponding return traffic without explicitly allowing all inbound traffic.\n\nConnection tracking states commonly include `NEW`, `ESTABLISHED`, `RELATED`, and `INVALID`.\n",html:`<h3 id="theory-10-2-stateful-firewalls">10.2 Stateful firewalls</h3><p>Stateful firewalls track connection state.</p>
<p>For example, a firewall can allow outbound TCP connections and permit the corresponding return traffic without explicitly allowing all inbound traffic.</p>
<p>Connection tracking states commonly include <code>NEW</code>, <code>ESTABLISHED</code>, <code>RELATED</code>, and <code>INVALID</code>.</p>
`,headings:[{id:"theory-10-2-stateful-firewalls",label:"10.2 Stateful firewalls",depth:3}]},"m07/p10/s3":{markdown:`### 10.3 Firewall actions

| Action | Meaning                                                     |
| ------ | ----------------------------------------------------------- |
| ACCEPT | Permit matching traffic                                     |
| DROP   | Silently discard matching traffic                           |
| REJECT | Reject and normally send an error response                  |
| LOG    | Record matching traffic, often combined with another action |
`,html:`<h3 id="theory-10-3-firewall-actions">10.3 Firewall actions</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Action</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>ACCEPT</td>
<td>Permit matching traffic</td>
</tr>
<tr>
<td>DROP</td>
<td>Silently discard matching traffic</td>
</tr>
<tr>
<td>REJECT</td>
<td>Reject and normally send an error response</td>
</tr>
<tr>
<td>LOG</td>
<td>Record matching traffic, often combined with another action</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-10-3-firewall-actions",label:"10.3 Firewall actions",depth:3}]},"m07/p11/s1":{markdown:`## 11. UFW — Uncomplicated Firewall

UFW provides a simplified firewall management interface, commonly used on Ubuntu.

### 11.1 Inspect UFW

\`\`\`bash
sudo ufw status verbose
\`\`\`
`,html:`<h3 id="theory-11-ufw-uncomplicated-firewall">11. UFW — Uncomplicated Firewall</h3><p>UFW provides a simplified firewall management interface, commonly used on Ubuntu.</p>
<h4 id="theory-11-1-inspect-ufw">11.1 Inspect UFW</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw status verbose
</code></pre></figure>
`,headings:[{id:"theory-11-ufw-uncomplicated-firewall",label:"11. UFW — Uncomplicated Firewall",depth:2},{id:"theory-11-1-inspect-ufw",label:"11.1 Inspect UFW",depth:3}]},"m07/p11/s2":{markdown:`### 11.2 Allow SSH before enabling

\`\`\`text
sudo ufw allow OpenSSH
\`\`\`

Verify that the application profile matches the actual SSH port.

For a custom SSH port, allow the correct TCP port explicitly.
`,html:`<h3 id="theory-11-2-allow-ssh-before-enabling">11.2 Allow SSH before enabling</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw allow OpenSSH
</code></pre></figure>
<p>Verify that the application profile matches the actual SSH port.</p>
<p>For a custom SSH port, allow the correct TCP port explicitly.</p>
`,headings:[{id:"theory-11-2-allow-ssh-before-enabling",label:"11.2 Allow SSH before enabling",depth:3}]},"m07/p11/s3":{markdown:`### 11.3 Enable UFW

\`\`\`text
sudo ufw enable
\`\`\`

Do this only after verifying that SSH access will remain permitted and that you have a recovery method.
`,html:`<h3 id="theory-11-3-enable-ufw">11.3 Enable UFW</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw enable
</code></pre></figure>
<p>Do this only after verifying that SSH access will remain permitted and that you have a recovery method.</p>
`,headings:[{id:"theory-11-3-enable-ufw",label:"11.3 Enable UFW",depth:3}]},"m07/p11/s4":{markdown:`### 11.4 Allow web traffic

\`\`\`text
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
\`\`\`

Allow a trusted source IP to reach SSH:

\`\`\`text
sudo ufw allow from 203.0.113.10 to any port 22 proto tcp
\`\`\`

The address is an illustrative documentation IP. Replace it with the correct trusted source.
`,html:`<h3 id="theory-11-4-allow-web-traffic">11.4 Allow web traffic</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
</code></pre></figure>
<p>Allow a trusted source IP to reach SSH:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw allow from 203.0.113.10 to any port 22 proto tcp
</code></pre></figure>
<p>The address is an illustrative documentation IP. Replace it with the correct trusted source.</p>
`,headings:[{id:"theory-11-4-allow-web-traffic",label:"11.4 Allow web traffic",depth:3}]},"m07/p11/s5":{markdown:`### 11.5 Deny traffic

\`\`\`text
sudo ufw deny 8000/tcp
\`\`\`

Inspect numbered rules:

\`\`\`bash
sudo ufw status numbered
\`\`\`

Delete a rule by its current number:

\`\`\`text
sudo ufw delete 3
\`\`\`

Rule numbers can change after deletion, so always inspect the list first.
`,html:`<h3 id="theory-11-5-deny-traffic">11.5 Deny traffic</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw deny 8000/tcp
</code></pre></figure>
<p>Inspect numbered rules:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw status numbered
</code></pre></figure>
<p>Delete a rule by its current number:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw delete 3
</code></pre></figure>
<p>Rule numbers can change after deletion, so always inspect the list first.</p>
`,headings:[{id:"theory-11-5-deny-traffic",label:"11.5 Deny traffic",depth:3}]},"m07/p11/s6":{markdown:`### 11.6 Default policies

A common host policy is:

\`\`\`text
sudo ufw default deny incoming
sudo ufw default allow outgoing
\`\`\`

These defaults are not suitable for every host. Routers, VPN gateways, and servers with special traffic requirements need different policies.
`,html:`<h3 id="theory-11-6-default-policies">11.6 Default policies</h3><p>A common host policy is:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw default deny incoming
sudo ufw default allow outgoing
</code></pre></figure>
<p>These defaults are not suitable for every host. Routers, VPN gateways, and servers with special traffic requirements need different policies.</p>
`,headings:[{id:"theory-11-6-default-policies",label:"11.6 Default policies",depth:3}]},"m07/p12/s1":{markdown:`## 12. firewalld

firewalld is commonly used on RHEL-family systems.

It provides zones, services, ports, and runtime/permanent configuration.

### 12.1 Inspect firewalld

\`\`\`bash
sudo firewall-cmd --state
\`\`\`

List active zones:

\`\`\`bash
sudo firewall-cmd --get-active-zones
\`\`\`

Show current zone configuration:

\`\`\`bash
sudo firewall-cmd --list-all
\`\`\`
`,html:`<h3 id="theory-12-firewalld">12. firewalld</h3><p>firewalld is commonly used on RHEL-family systems.</p>
<p>It provides zones, services, ports, and runtime/permanent configuration.</p>
<h4 id="theory-12-1-inspect-firewalld">12.1 Inspect firewalld</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --state
</code></pre></figure>
<p>List active zones:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --get-active-zones
</code></pre></figure>
<p>Show current zone configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --list-all
</code></pre></figure>
`,headings:[{id:"theory-12-firewalld",label:"12. firewalld",depth:2},{id:"theory-12-1-inspect-firewalld",label:"12.1 Inspect firewalld",depth:3}]},"m07/p12/s2":{markdown:"### 12.2 Allow HTTP and HTTPS\n\n```text\nsudo firewall-cmd --permanent --add-service=http\nsudo firewall-cmd --permanent --add-service=https\n```\n\nApply permanent configuration to runtime:\n\n```text\nsudo firewall-cmd --reload\n```\n",html:`<h3 id="theory-12-2-allow-http-and-https">12.2 Allow HTTP and HTTPS</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
</code></pre></figure>
<p>Apply permanent configuration to runtime:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --reload
</code></pre></figure>
`,headings:[{id:"theory-12-2-allow-http-and-https",label:"12.2 Allow HTTP and HTTPS",depth:3}]},"m07/p12/s3":{markdown:`### 12.3 Open a specific port

\`\`\`text
sudo firewall-cmd --permanent --add-port=8000/tcp
sudo firewall-cmd --reload
\`\`\`

Remove:

\`\`\`text
sudo firewall-cmd --permanent --remove-port=8000/tcp
sudo firewall-cmd --reload
\`\`\`
`,html:`<h3 id="theory-12-3-open-a-specific-port">12.3 Open a specific port</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --permanent --add-port=8000/tcp
sudo firewall-cmd --reload
</code></pre></figure>
<p>Remove:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --permanent --remove-port=8000/tcp
sudo firewall-cmd --reload
</code></pre></figure>
`,headings:[{id:"theory-12-3-open-a-specific-port",label:"12.3 Open a specific port",depth:3}]},"m07/p12/s4":{markdown:"### 12.4 Firewalld zones\n\nZones represent different levels of trust and traffic policy.\n\nExamples include `public`, `home`, `internal`, and `trusted`.\n\nA zone's actual rules depend on its configuration. Do not assume a zone is safe based only on its name.\n",html:`<h3 id="theory-12-4-firewalld-zones">12.4 Firewalld zones</h3><p>Zones represent different levels of trust and traffic policy.</p>
<p>Examples include <code>public</code>, <code>home</code>, <code>internal</code>, and <code>trusted</code>.</p>
<p>A zone&#39;s actual rules depend on its configuration. Do not assume a zone is safe based only on its name.</p>
`,headings:[{id:"theory-12-4-firewalld-zones",label:"12.4 Firewalld zones",depth:3}]},"m07/p12/s5":{markdown:`### 12.5 Runtime vs permanent

| Runtime                          | Permanent                 |
| -------------------------------- | ------------------------- |
| Affects current running firewall | Stored configuration      |
| May be lost on reload/restart    | Survives reload/restart   |
| Useful for temporary tests       | Useful for durable policy |

**Important:** Amazon Linux 2023 does not necessarily have firewalld installed or active by default. Check the host before using \`firewall-cmd\`.
`,html:`<h3 id="theory-12-5-runtime-vs-permanent">12.5 Runtime vs permanent</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Runtime</th>
<th>Permanent</th>
</tr>
</thead>
<tbody><tr>
<td>Affects current running firewall</td>
<td>Stored configuration</td>
</tr>
<tr>
<td>May be lost on reload/restart</td>
<td>Survives reload/restart</td>
</tr>
<tr>
<td>Useful for temporary tests</td>
<td>Useful for durable policy</td>
</tr>
</tbody></table>
</div>
<p><strong>Important:</strong> Amazon Linux 2023 does not necessarily have firewalld installed or active by default. Check the host before using <code>firewall-cmd</code>.</p>
`,headings:[{id:"theory-12-5-runtime-vs-permanent",label:"12.5 Runtime vs permanent",depth:3}]},"m07/p13/s1":{markdown:`## 13. iptables and nftables

\`iptables\` is a traditional command-line interface for Linux packet filtering.

Many modern distributions implement \`iptables\` commands through an nftables compatibility backend.

### 13.1 Inspect iptables rules

\`\`\`bash
sudo iptables -L -n -v
\`\`\`

Show rules in command-like format:

\`\`\`bash
sudo iptables -S
\`\`\`

Inspect NAT rules:

\`\`\`bash
sudo iptables -t nat -L -n -v
\`\`\`
`,html:`<h3 id="theory-13-iptables-and-nftables">13. iptables and nftables</h3><p><code>iptables</code> is a traditional command-line interface for Linux packet filtering.</p>
<p>Many modern distributions implement <code>iptables</code> commands through an nftables compatibility backend.</p>
<h4 id="theory-13-1-inspect-iptables-rules">13.1 Inspect iptables rules</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iptables -L -n -v
</code></pre></figure>
<p>Show rules in command-like format:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iptables -S
</code></pre></figure>
<p>Inspect NAT rules:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iptables -t nat -L -n -v
</code></pre></figure>
`,headings:[{id:"theory-13-iptables-and-nftables",label:"13. iptables and nftables",depth:2},{id:"theory-13-1-inspect-iptables-rules",label:"13.1 Inspect iptables rules",depth:3}]},"m07/p13/s2":{markdown:`### 13.2 Important chains

| Chain   | Purpose                             |
| ------- | ----------------------------------- |
| INPUT   | Packets destined for the local host |
| OUTPUT  | Packets generated locally           |
| FORWARD | Packets routed through the host     |
`,html:`<h3 id="theory-13-2-important-chains">13.2 Important chains</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Chain</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>INPUT</td>
<td>Packets destined for the local host</td>
</tr>
<tr>
<td>OUTPUT</td>
<td>Packets generated locally</td>
</tr>
<tr>
<td>FORWARD</td>
<td>Packets routed through the host</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-13-2-important-chains",label:"13.2 Important chains",depth:3}]},"m07/p13/s3":{markdown:`### 13.3 Example iptables rule

Allow TCP port 8080:

\`\`\`text
sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
\`\`\`

This appends a rule to the INPUT chain.

**Warning:** Appending an ACCEPT rule after an earlier matching DROP or REJECT rule may not allow the traffic. Rule order matters.
`,html:`<h3 id="theory-13-3-example-iptables-rule">13.3 Example iptables rule</h3><p>Allow TCP port 8080:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
</code></pre></figure>
<p>This appends a rule to the INPUT chain.</p>
<p><strong>Warning:</strong> Appending an ACCEPT rule after an earlier matching DROP or REJECT rule may not allow the traffic. Rule order matters.</p>
`,headings:[{id:"theory-13-3-example-iptables-rule",label:"13.3 Example iptables rule",depth:3}]},"m07/p13/s4":{markdown:`### 13.4 nftables

Inspect nftables rules:

\`\`\`bash
sudo nft list ruleset
\`\`\`

nftables provides tables, chains, sets, maps, and expressive matching capabilities.

For new low-level Linux firewall implementations, nftables is generally preferable to building new complex rulesets around legacy iptables syntax.
`,html:`<h3 id="theory-13-4-nftables">13.4 nftables</h3><p>Inspect nftables rules:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nft list ruleset
</code></pre></figure>
<p>nftables provides tables, chains, sets, maps, and expressive matching capabilities.</p>
<p>For new low-level Linux firewall implementations, nftables is generally preferable to building new complex rulesets around legacy iptables syntax.</p>
`,headings:[{id:"theory-13-4-nftables",label:"13.4 nftables",depth:3}]},"m07/p13/s5":{markdown:`### 13.5 Avoid mixing firewall managers

Docker, Kubernetes, UFW, firewalld, iptables and nftables may all interact with the host's packet filtering.

Directly modifying rules without understanding the active management system can break container networking, NAT, or application access.

Choose a clear owner for host firewall policy and inspect existing rules before modifying them.
`,html:`<h3 id="theory-13-5-avoid-mixing-firewall-managers">13.5 Avoid mixing firewall managers</h3><p>Docker, Kubernetes, UFW, firewalld, iptables and nftables may all interact with the host&#39;s packet filtering.</p>
<p>Directly modifying rules without understanding the active management system can break container networking, NAT, or application access.</p>
<p>Choose a clear owner for host firewall policy and inspect existing rules before modifying them.</p>
`,headings:[{id:"theory-13-5-avoid-mixing-firewall-managers",label:"13.5 Avoid mixing firewall managers",depth:3}]},"m07/p14/s1":{markdown:`## 14. Connectivity troubleshooting tools

A good network engineer does not rely on one command.

Each tool tests a different part of the network path.

### 14.1 \`ping\`

\`\`\`bash
ping -c 4 8.8.8.8
\`\`\`

Tests ICMP echo request/reply connectivity.

Example:

\`\`\`text
4 packets transmitted, 4 received, 0% packet loss
\`\`\`

However, failed ping does not prove a host is unreachable for TCP or UDP. ICMP may be blocked or rate-limited.
`,html:`<h3 id="theory-14-connectivity-troubleshooting-tools">14. Connectivity troubleshooting tools</h3><p>A good network engineer does not rely on one command.</p>
<p>Each tool tests a different part of the network path.</p>
<h4 id="theory-14-1-ping">14.1 <code>ping</code></h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ping -c 4 8.8.8.8
</code></pre></figure>
<p>Tests ICMP echo request/reply connectivity.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>4 packets transmitted, 4 received, 0% packet loss
</code></pre></figure>
<p>However, failed ping does not prove a host is unreachable for TCP or UDP. ICMP may be blocked or rate-limited.</p>
`,headings:[{id:"theory-14-connectivity-troubleshooting-tools",label:"14. Connectivity troubleshooting tools",depth:2},{id:"theory-14-1-ping",label:"14.1 ping",depth:3}]},"m07/p14/s2":{markdown:`### 14.2 \`traceroute\`

\`\`\`bash
traceroute example.com
\`\`\`

Shows intermediate hops that respond to traceroute probes.

Install on Ubuntu:

\`\`\`bash
sudo apt install traceroute
\`\`\`

Install on Amazon Linux:

\`\`\`bash
sudo dnf install traceroute
\`\`\`

Asterisks in traceroute output do not necessarily indicate packet loss for application traffic. Routers may not respond to probes.
`,html:`<h3 id="theory-14-2-traceroute">14.2 <code>traceroute</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>traceroute example.com
</code></pre></figure>
<p>Shows intermediate hops that respond to traceroute probes.</p>
<p>Install on Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install traceroute
</code></pre></figure>
<p>Install on Amazon Linux:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install traceroute
</code></pre></figure>
<p>Asterisks in traceroute output do not necessarily indicate packet loss for application traffic. Routers may not respond to probes.</p>
`,headings:[{id:"theory-14-2-traceroute",label:"14.2 traceroute",depth:3}]},"m07/p14/s3":{markdown:"### 14.3 `tracepath`\n\n```bash\ntracepath example.com\n```\n\nUseful for investigating paths and potential MTU-related issues.\n",html:`<h3 id="theory-14-3-tracepath">14.3 <code>tracepath</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>tracepath example.com
</code></pre></figure>
<p>Useful for investigating paths and potential MTU-related issues.</p>
`,headings:[{id:"theory-14-3-tracepath",label:"14.3 tracepath",depth:3}]},"m07/p14/s4":{markdown:"### 14.4 `dig`\n\n```bash\ndig example.com\n```\n\nUse it to determine whether DNS is returning the expected records.\n",html:`<h3 id="theory-14-4-dig">14.4 <code>dig</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dig example.com
</code></pre></figure>
<p>Use it to determine whether DNS is returning the expected records.</p>
`,headings:[{id:"theory-14-4-dig",label:"14.4 dig",depth:3}]},"m07/p14/s5":{markdown:`### 14.5 \`curl\`

\`\`\`bash
curl -I https://example.com
\`\`\`

Inspect the complete connection:

\`\`\`bash
curl -v https://example.com
\`\`\`

Measure request timing:

\`\`\`bash
curl -sS -o /dev/null \\
  -w 'DNS=%{time_namelookup} Connect=%{time_connect} TLS=%{time_appconnect} Total=%{time_total}\\n' \\
  https://example.com
\`\`\`

This can help separate DNS, connection establishment, TLS, and total request latency.
`,html:`<h3 id="theory-14-5-curl">14.5 <code>curl</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -I https://example.com
</code></pre></figure>
<p>Inspect the complete connection:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -v https://example.com
</code></pre></figure>
<p>Measure request timing:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -sS -o /dev/null \\
  -w &#39;DNS=%{time_namelookup} Connect=%{time_connect} TLS=%{time_appconnect} Total=%{time_total}\\n&#39; \\
  https://example.com
</code></pre></figure>
<p>This can help separate DNS, connection establishment, TLS, and total request latency.</p>
`,headings:[{id:"theory-14-5-curl",label:"14.5 curl",depth:3}]},"m07/p14/s6":{markdown:"### 14.6 `ss`\n\n```bash\nsudo ss -tulnp\n```\n\nInspect established TCP connections:\n\n```bash\nss -tn state established\n```\n",html:`<h3 id="theory-14-6-ss">14.6 <code>ss</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -tulnp
</code></pre></figure>
<p>Inspect established TCP connections:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ss -tn state established
</code></pre></figure>
`,headings:[{id:"theory-14-6-ss",label:"14.6 ss",depth:3}]},"m07/p14/s7":{markdown:"### 14.7 `nc`\n\n```bash\nnc -vz example.com 443\n```\n\nUseful for testing whether a TCP connection can be established.\n",html:`<h3 id="theory-14-7-nc">14.7 <code>nc</code></h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nc -vz example.com 443
</code></pre></figure>
<p>Useful for testing whether a TCP connection can be established.</p>
`,headings:[{id:"theory-14-7-nc",label:"14.7 nc",depth:3}]},"m07/p14/s8":{markdown:"### Tool selection\n\n| Symptom                    | First useful tools                             |\n| -------------------------- | ---------------------------------------------- |\n| No IP address              | `ip addr`, `nmcli`, `networkctl`               |\n| No route                   | `ip route`, `ip route get`                     |\n| DNS failure                | `resolvectl`, `getent`, `dig`                  |\n| Port not listening         | `ss`, `systemctl`, `journalctl`                |\n| TCP connection fails       | `nc`, `curl`, firewall inspection              |\n| Unexpected path            | `traceroute`, `tracepath`, `ip route`          |\n| Intermittent network issue | `ping`, `mtr`, packet capture                  |\n| Suspected packet loss      | Interface counters, `tcpdump`, network metrics |\n",html:`<h3 id="theory-tool-selection">Tool selection</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Symptom</th>
<th>First useful tools</th>
</tr>
</thead>
<tbody><tr>
<td>No IP address</td>
<td><code>ip addr</code>, <code>nmcli</code>, <code>networkctl</code></td>
</tr>
<tr>
<td>No route</td>
<td><code>ip route</code>, <code>ip route get</code></td>
</tr>
<tr>
<td>DNS failure</td>
<td><code>resolvectl</code>, <code>getent</code>, <code>dig</code></td>
</tr>
<tr>
<td>Port not listening</td>
<td><code>ss</code>, <code>systemctl</code>, <code>journalctl</code></td>
</tr>
<tr>
<td>TCP connection fails</td>
<td><code>nc</code>, <code>curl</code>, firewall inspection</td>
</tr>
<tr>
<td>Unexpected path</td>
<td><code>traceroute</code>, <code>tracepath</code>, <code>ip route</code></td>
</tr>
<tr>
<td>Intermittent network issue</td>
<td><code>ping</code>, <code>mtr</code>, packet capture</td>
</tr>
<tr>
<td>Suspected packet loss</td>
<td>Interface counters, <code>tcpdump</code>, network metrics</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-tool-selection",label:"Tool selection",depth:3}]},"m07/p15/s1":{markdown:`## 15. Packet capture with \`tcpdump\`

\`tcpdump\` captures and displays packets observed on a network interface.

It is one of the most valuable tools for advanced Linux network troubleshooting.

### 15.1 List interfaces

\`\`\`bash
sudo tcpdump -D
\`\`\`
`,html:`<h3 id="theory-15-packet-capture-with-tcpdump">15. Packet capture with <code>tcpdump</code></h3><p><code>tcpdump</code> captures and displays packets observed on a network interface.</p>
<p>It is one of the most valuable tools for advanced Linux network troubleshooting.</p>
<h4 id="theory-15-1-list-interfaces">15.1 List interfaces</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tcpdump -D
</code></pre></figure>
`,headings:[{id:"theory-15-packet-capture-with-tcpdump",label:"15. Packet capture with tcpdump",depth:2},{id:"theory-15-1-list-interfaces",label:"15.1 List interfaces",depth:3}]},"m07/p15/s2":{markdown:"### 15.2 Capture ICMP traffic\n\n```bash\nsudo tcpdump -ni any icmp\n```\n",html:`<h3 id="theory-15-2-capture-icmp-traffic">15.2 Capture ICMP traffic</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tcpdump -ni any icmp
</code></pre></figure>
`,headings:[{id:"theory-15-2-capture-icmp-traffic",label:"15.2 Capture ICMP traffic",depth:3}]},"m07/p15/s3":{markdown:"### 15.3 Capture traffic on port 443\n\n```bash\nsudo tcpdump -ni any 'tcp port 443'\n```\n",html:`<h3 id="theory-15-3-capture-traffic-on-port-443">15.3 Capture traffic on port 443</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tcpdump -ni any &#39;tcp port 443&#39;
</code></pre></figure>
`,headings:[{id:"theory-15-3-capture-traffic-on-port-443",label:"15.3 Capture traffic on port 443",depth:3}]},"m07/p15/s4":{markdown:"### 15.4 Capture DNS traffic\n\n```bash\nsudo tcpdump -ni any 'port 53'\n```\n",html:`<h3 id="theory-15-4-capture-dns-traffic">15.4 Capture DNS traffic</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tcpdump -ni any &#39;port 53&#39;
</code></pre></figure>
`,headings:[{id:"theory-15-4-capture-dns-traffic",label:"15.4 Capture DNS traffic",depth:3}]},"m07/p15/s5":{markdown:`### 15.5 Save a packet capture

\`\`\`bash
sudo tcpdump -ni any -c 100 -w /tmp/network-debug.pcap
\`\`\`

\`-c 100\` stops after 100 captured packets.

Packet captures may contain credentials, tokens, internal addresses, or application data. Protect and retain them according to your organization's security policies.
`,html:`<h3 id="theory-15-5-save-a-packet-capture">15.5 Save a packet capture</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tcpdump -ni any -c 100 -w /tmp/network-debug.pcap
</code></pre></figure>
<p><code>-c 100</code> stops after 100 captured packets.</p>
<p>Packet captures may contain credentials, tokens, internal addresses, or application data. Protect and retain them according to your organization&#39;s security policies.</p>
`,headings:[{id:"theory-15-5-save-a-packet-capture",label:"15.5 Save a packet capture",depth:3}]},"m07/p15/s6":{markdown:`### 15.6 Understanding the TCP handshake

\`\`\`text
Client -> Server: SYN
Server -> Client: SYN-ACK
Client -> Server: ACK
\`\`\`

Simplified TCP three-way handshake. Once established, the connection can exchange application data.

If you observe outgoing SYN packets but no SYN-ACK responses, possible causes include routing problems, filtering, server unavailability, or return-path problems.

If the server responds with RST, the destination may be rejecting the connection or no suitable listener exists.

Packet capture evidence should be interpreted together with routing, firewall, and application state.
`,html:`<h3 id="theory-15-6-understanding-the-tcp-handshake">15.6 Understanding the TCP handshake</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Client -&gt; Server: SYN
Server -&gt; Client: SYN-ACK
Client -&gt; Server: ACK
</code></pre></figure>
<p>Simplified TCP three-way handshake. Once established, the connection can exchange application data.</p>
<p>If you observe outgoing SYN packets but no SYN-ACK responses, possible causes include routing problems, filtering, server unavailability, or return-path problems.</p>
<p>If the server responds with RST, the destination may be rejecting the connection or no suitable listener exists.</p>
<p>Packet capture evidence should be interpreted together with routing, firewall, and application state.</p>
`,headings:[{id:"theory-15-6-understanding-the-tcp-handshake",label:"15.6 Understanding the TCP handshake",depth:3}]},"m07/p16/s1":{markdown:`## 16. AWS EC2 networking

Linux networking and AWS networking must be understood together.

An EC2 instance can have correct Linux network configuration but still be unreachable because of AWS network controls.

### 16.1 EC2 network architecture

| EC2 network component | Role |
| --- | --- |
| Internet client | Starts the request |
| Internet Gateway | Internet connectivity for appropriately routed public subnets |
| VPC subnet and route table | Determines routing |
| Security group and network ACL | Cloud traffic controls |
| EC2 Linux instance | Host firewall, listening socket and application |

This diagram is conceptual. Security groups apply to network interfaces, network ACLs apply at subnet boundaries, and routing decisions occur at relevant points in the network path.
`,html:`<h3 id="theory-16-aws-ec2-networking">16. AWS EC2 networking</h3><p>Linux networking and AWS networking must be understood together.</p>
<p>An EC2 instance can have correct Linux network configuration but still be unreachable because of AWS network controls.</p>
<h4 id="theory-16-1-ec2-network-architecture">16.1 EC2 network architecture</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>EC2 network component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>Internet client</td>
<td>Starts the request</td>
</tr>
<tr>
<td>Internet Gateway</td>
<td>Internet connectivity for appropriately routed public subnets</td>
</tr>
<tr>
<td>VPC subnet and route table</td>
<td>Determines routing</td>
</tr>
<tr>
<td>Security group and network ACL</td>
<td>Cloud traffic controls</td>
</tr>
<tr>
<td>EC2 Linux instance</td>
<td>Host firewall, listening socket and application</td>
</tr>
</tbody></table>
</div>
<p>This diagram is conceptual. Security groups apply to network interfaces, network ACLs apply at subnet boundaries, and routing decisions occur at relevant points in the network path.</p>
`,headings:[{id:"theory-16-aws-ec2-networking",label:"16. AWS EC2 networking",depth:2},{id:"theory-16-1-ec2-network-architecture",label:"16.1 EC2 network architecture",depth:3}]},"m07/p16/s2":{markdown:`### 16.2 Security groups vs network ACLs

| Security group                                           | Network ACL                                 |
| -------------------------------------------------------- | ------------------------------------------- |
| Stateful                                                 | Stateless                                   |
| Associated with ENIs                                     | Associated with subnets                     |
| Allow rules                                              | Allow and deny rules                        |
| Return traffic automatically tracked for supported flows | Return traffic must be explicitly permitted |
| Common for instance-level network access policy          | Additional subnet-level traffic controls    |
`,html:`<h3 id="theory-16-2-security-groups-vs-network-acls">16.2 Security groups vs network ACLs</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Security group</th>
<th>Network ACL</th>
</tr>
</thead>
<tbody><tr>
<td>Stateful</td>
<td>Stateless</td>
</tr>
<tr>
<td>Associated with ENIs</td>
<td>Associated with subnets</td>
</tr>
<tr>
<td>Allow rules</td>
<td>Allow and deny rules</td>
</tr>
<tr>
<td>Return traffic automatically tracked for supported flows</td>
<td>Return traffic must be explicitly permitted</td>
</tr>
<tr>
<td>Common for instance-level network access policy</td>
<td>Additional subnet-level traffic controls</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-16-2-security-groups-vs-network-acls",label:"16.2 Security groups vs network ACLs",depth:3}]},"m07/p16/s3":{markdown:`### 16.3 Common EC2 access requirements

For a public web server:

| Port | Protocol | Typical source                                  |
| ---- | -------- | ----------------------------------------------- |
| 22   | TCP      | Trusted admin IP or approved management network |
| 80   | TCP      | Public internet, if serving HTTP                |
| 443  | TCP      | Public internet, if serving HTTPS               |
| 8000 | TCP      | Usually internal only                           |
| 5432 | TCP      | Approved application tier only                  |

For production, avoid exposing databases or internal application ports directly to the public internet.
`,html:`<h3 id="theory-16-3-common-ec2-access-requirements">16.3 Common EC2 access requirements</h3><p>For a public web server:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Port</th>
<th>Protocol</th>
<th>Typical source</th>
</tr>
</thead>
<tbody><tr>
<td>22</td>
<td>TCP</td>
<td>Trusted admin IP or approved management network</td>
</tr>
<tr>
<td>80</td>
<td>TCP</td>
<td>Public internet, if serving HTTP</td>
</tr>
<tr>
<td>443</td>
<td>TCP</td>
<td>Public internet, if serving HTTPS</td>
</tr>
<tr>
<td>8000</td>
<td>TCP</td>
<td>Usually internal only</td>
</tr>
<tr>
<td>5432</td>
<td>TCP</td>
<td>Approved application tier only</td>
</tr>
</tbody></table>
</div>
<p>For production, avoid exposing databases or internal application ports directly to the public internet.</p>
`,headings:[{id:"theory-16-3-common-ec2-access-requirements",label:"16.3 Common EC2 access requirements",depth:3}]},"m07/p16/s4":{markdown:`### 16.4 Public IP vs private IP

An EC2 instance typically uses private IP addressing inside its VPC.

A public IPv4 address or Elastic IP can provide internet reachability through AWS networking, provided routes and access controls permit it.

An Elastic IP is not a Linux interface address you normally assign manually inside the instance.
`,html:`<h3 id="theory-16-4-public-ip-vs-private-ip">16.4 Public IP vs private IP</h3><p>An EC2 instance typically uses private IP addressing inside its VPC.</p>
<p>A public IPv4 address or Elastic IP can provide internet reachability through AWS networking, provided routes and access controls permit it.</p>
<p>An Elastic IP is not a Linux interface address you normally assign manually inside the instance.</p>
`,headings:[{id:"theory-16-4-public-ip-vs-private-ip",label:"16.4 Public IP vs private IP",depth:3}]},"m07/p16/s5":{markdown:`### 16.5 Common EC2 connection failure

You attempt:

\`\`\`text
ssh -i key.pem ec2-user@PUBLIC_IP
\`\`\`

The connection times out.

Possible causes:

- Security group does not allow SSH from your source IP.
- Instance lacks appropriate public connectivity.
- Subnet route table lacks a valid internet route.
- Network ACL blocks traffic.
- Host firewall blocks SSH.
- SSH daemon is not listening.
- Wrong public IP or instance state.

A timeout is different from:

\`\`\`text
Permission denied (publickey)
\`\`\`

\`Permission denied (publickey)\` usually indicates that the SSH connection reached an SSH server, but authentication failed.

This distinction is important for root cause analysis.
`,html:`<h3 id="theory-16-5-common-ec2-connection-failure">16.5 Common EC2 connection failure</h3><p>You attempt:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ssh -i key.pem ec2-user@PUBLIC_IP
</code></pre></figure>
<p>The connection times out.</p>
<p>Possible causes:</p>
<ul>
<li>Security group does not allow SSH from your source IP.</li>
<li>Instance lacks appropriate public connectivity.</li>
<li>Subnet route table lacks a valid internet route.</li>
<li>Network ACL blocks traffic.</li>
<li>Host firewall blocks SSH.</li>
<li>SSH daemon is not listening.</li>
<li>Wrong public IP or instance state.</li>
</ul>
<p>A timeout is different from:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Permission denied (publickey)
</code></pre></figure>
<p><code>Permission denied (publickey)</code> usually indicates that the SSH connection reached an SSH server, but authentication failed.</p>
<p>This distinction is important for root cause analysis.</p>
`,headings:[{id:"theory-16-5-common-ec2-connection-failure",label:"16.5 Common EC2 connection failure",depth:3}]},"m07/p17/s1":{markdown:`## 17. Production network troubleshooting

Use a layered approach instead of randomly changing firewall rules.

### Scenario 1 — Server has no network connectivity

Inspect:

\`\`\`bash
ip addr
ip link
ip route
\`\`\`

Verify the interface has an appropriate IP address and route.

Then test the next hop, where ICMP is permitted.

Possible causes include missing DHCP configuration, interface down, wrong subnet, or missing default route.
`,html:`<h3 id="theory-17-production-network-troubleshooting">17. Production network troubleshooting</h3><p>Use a layered approach instead of randomly changing firewall rules.</p>
<h4 id="theory-scenario-1-server-has-no-network-connectivity">Scenario 1 — Server has no network connectivity</h4><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip addr
ip link
ip route
</code></pre></figure>
<p>Verify the interface has an appropriate IP address and route.</p>
<p>Then test the next hop, where ICMP is permitted.</p>
<p>Possible causes include missing DHCP configuration, interface down, wrong subnet, or missing default route.</p>
`,headings:[{id:"theory-17-production-network-troubleshooting",label:"17. Production network troubleshooting",depth:2},{id:"theory-scenario-1-server-has-no-network-connectivity",label:"Scenario 1 — Server has no network connectivity",depth:3}]},"m07/p17/s2":{markdown:`### Scenario 2 — IP connectivity works but DNS fails

Example:

\`\`\`bash
ping -c 3 1.1.1.1
\`\`\`

works, but:

\`\`\`bash
getent hosts example.com
\`\`\`

fails.

Inspect:

\`\`\`bash
cat /etc/resolv.conf
resolvectl status
dig example.com
\`\`\`

Investigate DNS server reachability, resolver configuration, search domains, and firewall rules for DNS traffic.
`,html:`<h3 id="theory-scenario-2-ip-connectivity-works-but-dns-fails">Scenario 2 — IP connectivity works but DNS fails</h3><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ping -c 3 1.1.1.1
</code></pre></figure>
<p>works, but:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>getent hosts example.com
</code></pre></figure>
<p>fails.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/resolv.conf
resolvectl status
dig example.com
</code></pre></figure>
<p>Investigate DNS server reachability, resolver configuration, search domains, and firewall rules for DNS traffic.</p>
`,headings:[{id:"theory-scenario-2-ip-connectivity-works-but-dns-fails",label:"Scenario 2 — IP connectivity works but DNS fails",depth:3}]},"m07/p17/s3":{markdown:`### Scenario 3 — Application runs but port is inaccessible

Inspect the service:

\`\`\`bash
systemctl status myapp
\`\`\`

Check listening sockets:

\`\`\`bash
sudo ss -lntp
\`\`\`

Test locally:

\`\`\`bash
curl -v http://127.0.0.1:8000/
\`\`\`

Then test through the instance's private address and relevant network path.

Potential causes include binding only to loopback, host firewall rules, cloud security groups, or reverse-proxy misconfiguration.
`,html:`<h3 id="theory-scenario-3-application-runs-but-port-is-inaccessible">Scenario 3 — Application runs but port is inaccessible</h3><p>Inspect the service:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
</code></pre></figure>
<p>Check listening sockets:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -lntp
</code></pre></figure>
<p>Test locally:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -v http://127.0.0.1:8000/
</code></pre></figure>
<p>Then test through the instance&#39;s private address and relevant network path.</p>
<p>Potential causes include binding only to loopback, host firewall rules, cloud security groups, or reverse-proxy misconfiguration.</p>
`,headings:[{id:"theory-scenario-3-application-runs-but-port-is-inaccessible",label:"Scenario 3 — Application runs but port is inaccessible",depth:3}]},"m07/p17/s4":{markdown:`### Scenario 4 — Connection refused vs timeout

| Symptom                | Common interpretation                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| Connection refused     | Destination or intermediary actively rejected the connection, often because no listener exists |
| Connection timed out   | No successful connection response within the timeout                                           |
| DNS resolution failure | Name could not be resolved through the configured resolver path                                |
| TLS certificate error  | Network connection may work, but certificate validation failed                                 |
| HTTP 502               | Gateway or reverse proxy could not obtain a valid upstream response                            |

These are diagnostic clues, not definitive root causes.
`,html:`<h3 id="theory-scenario-4-connection-refused-vs-timeout">Scenario 4 — Connection refused vs timeout</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Symptom</th>
<th>Common interpretation</th>
</tr>
</thead>
<tbody><tr>
<td>Connection refused</td>
<td>Destination or intermediary actively rejected the connection, often because no listener exists</td>
</tr>
<tr>
<td>Connection timed out</td>
<td>No successful connection response within the timeout</td>
</tr>
<tr>
<td>DNS resolution failure</td>
<td>Name could not be resolved through the configured resolver path</td>
</tr>
<tr>
<td>TLS certificate error</td>
<td>Network connection may work, but certificate validation failed</td>
</tr>
<tr>
<td>HTTP 502</td>
<td>Gateway or reverse proxy could not obtain a valid upstream response</td>
</tr>
</tbody></table>
</div>
<p>These are diagnostic clues, not definitive root causes.</p>
`,headings:[{id:"theory-scenario-4-connection-refused-vs-timeout",label:"Scenario 4 — Connection refused vs timeout",depth:3}]},"m07/p17/s5":{markdown:`### Scenario 5 — Intermittent connectivity

Inspect:

\`\`\`bash
ip -s link
\`\`\`

Check interface errors and drops.

Use:

\`\`\`bash
mtr example.com
\`\`\`

where installed and permitted.

Correlate packet loss, latency, application logs, and network metrics over time.

Do not assume an intermediate router's missing traceroute response proves end-to-end packet loss.
`,html:`<h3 id="theory-scenario-5-intermittent-connectivity">Scenario 5 — Intermittent connectivity</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip -s link
</code></pre></figure>
<p>Check interface errors and drops.</p>
<p>Use:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mtr example.com
</code></pre></figure>
<p>where installed and permitted.</p>
<p>Correlate packet loss, latency, application logs, and network metrics over time.</p>
<p>Do not assume an intermediate router&#39;s missing traceroute response proves end-to-end packet loss.</p>
`,headings:[{id:"theory-scenario-5-intermittent-connectivity",label:"Scenario 5 — Intermittent connectivity",depth:3}]},"m07/p17/s6":{markdown:`### Scenario 6 — Wrong routing table

Inspect:

\`\`\`bash
ip route
ip rule
ip route get 10.20.1.10
\`\`\`

Look for an incorrect default route, overly broad static route, policy routing rule, or unexpected source address.

On multi-interface hosts, asymmetric routing can cause connections to fail even when both interfaces appear healthy.
`,html:`<h3 id="theory-scenario-6-wrong-routing-table">Scenario 6 — Wrong routing table</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ip route
ip rule
ip route get 10.20.1.10
</code></pre></figure>
<p>Look for an incorrect default route, overly broad static route, policy routing rule, or unexpected source address.</p>
<p>On multi-interface hosts, asymmetric routing can cause connections to fail even when both interfaces appear healthy.</p>
`,headings:[{id:"theory-scenario-6-wrong-routing-table",label:"Scenario 6 — Wrong routing table",depth:3}]},"m07/p17/s7":{markdown:`### Scenario 7 — Firewall rule blocks a service

Inspect the active firewall manager.

UFW:

\`\`\`bash
sudo ufw status verbose
\`\`\`

firewalld:

\`\`\`bash
sudo firewall-cmd --list-all
\`\`\`

nftables:

\`\`\`bash
sudo nft list ruleset
\`\`\`

iptables:

\`\`\`bash
sudo iptables -S
\`\`\`

Also inspect cloud security controls where applicable.

Avoid disabling the entire firewall as a first troubleshooting step.
`,html:`<h3 id="theory-scenario-7-firewall-rule-blocks-a-service">Scenario 7 — Firewall rule blocks a service</h3><p>Inspect the active firewall manager.</p>
<p>UFW:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ufw status verbose
</code></pre></figure>
<p>firewalld:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo firewall-cmd --list-all
</code></pre></figure>
<p>nftables:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nft list ruleset
</code></pre></figure>
<p>iptables:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo iptables -S
</code></pre></figure>
<p>Also inspect cloud security controls where applicable.</p>
<p>Avoid disabling the entire firewall as a first troubleshooting step.</p>
`,headings:[{id:"theory-scenario-7-firewall-rule-blocks-a-service",label:"Scenario 7 — Firewall rule blocks a service",depth:3}]},"m07/p18/s1":{markdown:`## 18. Hands-on networking labs

Use a disposable Linux VM or an isolated lab network. For AWS labs, use a test EC2 instance and maintain a recovery path.

**Linux networking lab tracker**

Nine practical labs, with 45 tasks in total.

### Lab 1 · Interface and IP discovery

- Identify all network interfaces

- Inspect IPv4 and IPv6 addresses

- Find MAC addresses and MTU values

- Identify the active interface

- Explain loopback vs external interfaces
`,html:`<h3 id="theory-18-hands-on-networking-labs">18. Hands-on networking labs</h3><p>Use a disposable Linux VM or an isolated lab network. For AWS labs, use a test EC2 instance and maintain a recovery path.</p>
<p><strong>Linux networking lab tracker</strong></p>
<p>Nine practical labs, with 45 tasks in total.</p>
<h4 id="theory-lab-1-interface-and-ip-discovery">Lab 1 · Interface and IP discovery</h4><ul>
<li><p>Identify all network interfaces</p>
</li>
<li><p>Inspect IPv4 and IPv6 addresses</p>
</li>
<li><p>Find MAC addresses and MTU values</p>
</li>
<li><p>Identify the active interface</p>
</li>
<li><p>Explain loopback vs external interfaces</p>
</li>
</ul>
`,headings:[{id:"theory-18-hands-on-networking-labs",label:"18. Hands-on networking labs",depth:2},{id:"theory-lab-1-interface-and-ip-discovery",label:"Lab 1 · Interface and IP discovery",depth:3}]},"m07/p18/s2":{markdown:`### Lab 2 · IP and subnetting

- Calculate /24 and /26 subnets

- Identify network and broadcast addresses

- Inspect the current default gateway

- Add and remove a temporary lab IP

- Verify interface state
`,html:`<h3 id="theory-lab-2-ip-and-subnetting">Lab 2 · IP and subnetting</h3><ul>
<li><p>Calculate /24 and /26 subnets</p>
</li>
<li><p>Identify network and broadcast addresses</p>
</li>
<li><p>Inspect the current default gateway</p>
</li>
<li><p>Add and remove a temporary lab IP</p>
</li>
<li><p>Verify interface state</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-ip-and-subnetting",label:"Lab 2 · IP and subnetting",depth:3}]},"m07/p18/s3":{markdown:`### Lab 3 · Netplan or NetworkManager

- Identify the active network manager

- Inspect existing connection configuration

- Create a test network configuration

- Validate configuration before applying

- Verify IP, gateway and DNS settings
`,html:`<h3 id="theory-lab-3-netplan-or-networkmanager">Lab 3 · Netplan or NetworkManager</h3><ul>
<li><p>Identify the active network manager</p>
</li>
<li><p>Inspect existing connection configuration</p>
</li>
<li><p>Create a test network configuration</p>
</li>
<li><p>Validate configuration before applying</p>
</li>
<li><p>Verify IP, gateway and DNS settings</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-netplan-or-networkmanager",label:"Lab 3 · Netplan or NetworkManager",depth:3}]},"m07/p18/s4":{markdown:`### Lab 4 · DNS troubleshooting

- Inspect /etc/resolv.conf

- Query DNS with dig

- Compare dig and getent results

- Inspect systemd-resolved settings where applicable

- Diagnose a simulated DNS failure
`,html:`<h3 id="theory-lab-4-dns-troubleshooting">Lab 4 · DNS troubleshooting</h3><ul>
<li><p>Inspect /etc/resolv.conf</p>
</li>
<li><p>Query DNS with dig</p>
</li>
<li><p>Compare dig and getent results</p>
</li>
<li><p>Inspect systemd-resolved settings where applicable</p>
</li>
<li><p>Diagnose a simulated DNS failure</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-dns-troubleshooting",label:"Lab 4 · DNS troubleshooting",depth:3}]},"m07/p18/s5":{markdown:`### Lab 5 · Routing

- Inspect the main routing table

- Find a route using ip route get

- Create a temporary route in an isolated lab

- Inspect policy routing rules

- Remove the temporary route
`,html:`<h3 id="theory-lab-5-routing">Lab 5 · Routing</h3><ul>
<li><p>Inspect the main routing table</p>
</li>
<li><p>Find a route using ip route get</p>
</li>
<li><p>Create a temporary route in an isolated lab</p>
</li>
<li><p>Inspect policy routing rules</p>
</li>
<li><p>Remove the temporary route</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-routing",label:"Lab 5 · Routing",depth:3}]},"m07/p18/s6":{markdown:`### Lab 6 · Firewalls

- Identify the active firewall backend

- Inspect current firewall rules

- Create a restricted test-port rule

- Verify allowed and blocked traffic

- Remove the test rule safely
`,html:`<h3 id="theory-lab-6-firewalls">Lab 6 · Firewalls</h3><ul>
<li><p>Identify the active firewall backend</p>
</li>
<li><p>Inspect current firewall rules</p>
</li>
<li><p>Create a restricted test-port rule</p>
</li>
<li><p>Verify allowed and blocked traffic</p>
</li>
<li><p>Remove the test rule safely</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-firewalls",label:"Lab 6 · Firewalls",depth:3}]},"m07/p18/s7":{markdown:`### Lab 7 · Connectivity and packet capture

- Test ICMP connectivity

- Trace a network path

- Test a TCP port using nc

- Inspect listening sockets using ss

- Capture a TCP handshake using tcpdump
`,html:`<h3 id="theory-lab-7-connectivity-and-packet-capture">Lab 7 · Connectivity and packet capture</h3><ul>
<li><p>Test ICMP connectivity</p>
</li>
<li><p>Trace a network path</p>
</li>
<li><p>Test a TCP port using nc</p>
</li>
<li><p>Inspect listening sockets using ss</p>
</li>
<li><p>Capture a TCP handshake using tcpdump</p>
</li>
</ul>
`,headings:[{id:"theory-lab-7-connectivity-and-packet-capture",label:"Lab 7 · Connectivity and packet capture",depth:3}]},"m07/p18/s8":{markdown:`### Lab 8 · AWS EC2 networking

- Inspect EC2 private and public IP information

- Review subnet routing

- Review security group rules

- Verify SSH and HTTP reachability

- Diagnose a simulated application connectivity issue
`,html:`<h3 id="theory-lab-8-aws-ec2-networking">Lab 8 · AWS EC2 networking</h3><ul>
<li><p>Inspect EC2 private and public IP information</p>
</li>
<li><p>Review subnet routing</p>
</li>
<li><p>Review security group rules</p>
</li>
<li><p>Verify SSH and HTTP reachability</p>
</li>
<li><p>Diagnose a simulated application connectivity issue</p>
</li>
</ul>
`,headings:[{id:"theory-lab-8-aws-ec2-networking",label:"Lab 8 · AWS EC2 networking",depth:3}]},"m07/p18/s9":{markdown:`### Lab 9 · Incident response

- Investigate a DNS failure

- Diagnose a connection timeout

- Investigate a connection refused error

- Trace a blocked application port

- Write a root cause analysis and prevention plan

 
`,html:`<h3 id="theory-lab-9-incident-response">Lab 9 · Incident response</h3><ul>
<li><p>Investigate a DNS failure</p>
</li>
<li><p>Diagnose a connection timeout</p>
</li>
<li><p>Investigate a connection refused error</p>
</li>
<li><p>Trace a blocked application port</p>
</li>
<li><p>Write a root cause analysis and prevention plan</p>
</li>
</ul>
`,headings:[{id:"theory-lab-9-incident-response",label:"Lab 9 · Incident response",depth:3}]},"m07/p19/s1":{markdown:`## 19. Networking interview questions

Try answering each question before checking the relevant section.

- What is the difference between a MAC address and an IP address?

- What is CIDR?

- What is the difference between static IP and DHCP?

- Why is ip preferred over ifconfig?

- What is Netplan?

- What is NetworkManager?

- What is /etc/resolv.conf?

- What is the default gateway?

- How does Linux select a route?

- What is the difference between TCP and UDP?

- What is the difference between UFW and iptables?

- What is the difference between security groups and NACLs?

- Why can ping fail while HTTPS works?

- What is the difference between connection refused and timeout?

- How do you investigate a service listening on localhost only?

- What does tcpdump do?
`,html:`<h3 id="theory-19-networking-interview-questions">19. Networking interview questions</h3><p>Try answering each question before checking the relevant section.</p>
<ul>
<li><p>What is the difference between a MAC address and an IP address?</p>
</li>
<li><p>What is CIDR?</p>
</li>
<li><p>What is the difference between static IP and DHCP?</p>
</li>
<li><p>Why is ip preferred over ifconfig?</p>
</li>
<li><p>What is Netplan?</p>
</li>
<li><p>What is NetworkManager?</p>
</li>
<li><p>What is /etc/resolv.conf?</p>
</li>
<li><p>What is the default gateway?</p>
</li>
<li><p>How does Linux select a route?</p>
</li>
<li><p>What is the difference between TCP and UDP?</p>
</li>
<li><p>What is the difference between UFW and iptables?</p>
</li>
<li><p>What is the difference between security groups and NACLs?</p>
</li>
<li><p>Why can ping fail while HTTPS works?</p>
</li>
<li><p>What is the difference between connection refused and timeout?</p>
</li>
<li><p>How do you investigate a service listening on localhost only?</p>
</li>
<li><p>What does tcpdump do?</p>
</li>
</ul>
`,headings:[{id:"theory-19-networking-interview-questions",label:"19. Networking interview questions",depth:2}]},"m07/p20/s1":{markdown:"## 20. Essential command reference\n\n| Category             | Commands                                           |\n| -------------------- | -------------------------------------------------- |\n| Interfaces           | `ip addr`, `ip link`, `ip -s link`                 |\n| IP configuration     | `ip addr add`, `ip addr del`                       |\n| Routing              | `ip route`, `ip route get`, `ip rule`              |\n| Neighbor discovery   | `ip neigh`                                         |\n| Ubuntu configuration | `netplan generate`, `netplan try`, `netplan apply` |\n| NetworkManager       | `nmcli`, `nmtui`                                   |\n| DNS                  | `dig`, `nslookup`, `host`, `getent`, `resolvectl`  |\n| TCP/UDP sockets      | `ss`, `nc`                                         |\n| Connectivity         | `ping`, `traceroute`, `tracepath`, `mtr`           |\n| HTTP/TLS             | `curl`, `openssl s_client`                         |\n| UFW                  | `ufw status`, `allow`, `deny`, `delete`            |\n| firewalld            | `firewall-cmd`                                     |\n| iptables             | `iptables -L`, `iptables -S`                       |\n| nftables             | `nft list ruleset`                                 |\n| Packet capture       | `tcpdump`                                          |\n| Service logs         | `journalctl`, `systemctl`                          |\n",html:`<h3 id="theory-20-essential-command-reference">20. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Category</th>
<th>Commands</th>
</tr>
</thead>
<tbody><tr>
<td>Interfaces</td>
<td><code>ip addr</code>, <code>ip link</code>, <code>ip -s link</code></td>
</tr>
<tr>
<td>IP configuration</td>
<td><code>ip addr add</code>, <code>ip addr del</code></td>
</tr>
<tr>
<td>Routing</td>
<td><code>ip route</code>, <code>ip route get</code>, <code>ip rule</code></td>
</tr>
<tr>
<td>Neighbor discovery</td>
<td><code>ip neigh</code></td>
</tr>
<tr>
<td>Ubuntu configuration</td>
<td><code>netplan generate</code>, <code>netplan try</code>, <code>netplan apply</code></td>
</tr>
<tr>
<td>NetworkManager</td>
<td><code>nmcli</code>, <code>nmtui</code></td>
</tr>
<tr>
<td>DNS</td>
<td><code>dig</code>, <code>nslookup</code>, <code>host</code>, <code>getent</code>, <code>resolvectl</code></td>
</tr>
<tr>
<td>TCP/UDP sockets</td>
<td><code>ss</code>, <code>nc</code></td>
</tr>
<tr>
<td>Connectivity</td>
<td><code>ping</code>, <code>traceroute</code>, <code>tracepath</code>, <code>mtr</code></td>
</tr>
<tr>
<td>HTTP/TLS</td>
<td><code>curl</code>, <code>openssl s_client</code></td>
</tr>
<tr>
<td>UFW</td>
<td><code>ufw status</code>, <code>allow</code>, <code>deny</code>, <code>delete</code></td>
</tr>
<tr>
<td>firewalld</td>
<td><code>firewall-cmd</code></td>
</tr>
<tr>
<td>iptables</td>
<td><code>iptables -L</code>, <code>iptables -S</code></td>
</tr>
<tr>
<td>nftables</td>
<td><code>nft list ruleset</code></td>
</tr>
<tr>
<td>Packet capture</td>
<td><code>tcpdump</code></td>
</tr>
<tr>
<td>Service logs</td>
<td><code>journalctl</code>, <code>systemctl</code></td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-20-essential-command-reference",label:"20. Essential command reference",depth:2}]},"m07/p21/s1":{markdown:`## 21. Final capstone — Production-style AWS networking

Deploy a Linux web application on EC2 with a secure network design.

| Capstone component | Responsibility |
| --- | --- |
| Internet users | HTTPS requests |
| AWS VPC networking | Public routing, security groups and subnet controls |
| EC2 Nginx reverse proxy | Listens on 443 and forwards to the local application |
| Python / Django application | Listens on 127.0.0.1:8000 |
| Logs | Nginx, application and systemd |
| Monitoring | Latency, errors and reachability |

The project should demonstrate:

- Correct VPC, subnet, and route-table configuration.
- SSH restricted to trusted administration access.
- HTTPS exposed to intended users.
- Application port 8000 not directly exposed publicly.
- DNS records resolving to the intended public endpoint.
- Linux firewall rules consistent with AWS security groups.
- Connectivity verification using \`ip\`, \`ss\`, \`dig\`, \`curl\`, and \`tcpdump\`.
- A troubleshooting runbook for DNS failures, timeouts, and unavailable services.

### Production readiness checklist

By the end of Module 7, you should be able to configure and inspect Linux network interfaces, understand subnetting and routing, manage Netplan or NetworkManager, troubleshoot DNS, configure host firewalls safely, inspect sockets and packets, and diagnose EC2 connectivity issues.

**Key engineering principle:** Network troubleshooting becomes much faster when you identify the failing layer — DNS, routing, transport, firewall, or application — instead of treating every connectivity problem as a firewall issue.

**Next module: Linux SSH & Remote Access Management** — OpenSSH client/server, SSH key authentication, \`sshd_config\`, SCP, SFTP, SSH tunneling, agent forwarding, bastion hosts, security hardening, and production SSH troubleshooting.
`,html:`<h3 id="theory-21-final-capstone-production-style-aws-networking">21. Final capstone — Production-style AWS networking</h3><p>Deploy a Linux web application on EC2 with a secure network design.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Capstone component</th>
<th>Responsibility</th>
</tr>
</thead>
<tbody><tr>
<td>Internet users</td>
<td>HTTPS requests</td>
</tr>
<tr>
<td>AWS VPC networking</td>
<td>Public routing, security groups and subnet controls</td>
</tr>
<tr>
<td>EC2 Nginx reverse proxy</td>
<td>Listens on 443 and forwards to the local application</td>
</tr>
<tr>
<td>Python / Django application</td>
<td>Listens on 127.0.0.1:8000</td>
</tr>
<tr>
<td>Logs</td>
<td>Nginx, application and systemd</td>
</tr>
<tr>
<td>Monitoring</td>
<td>Latency, errors and reachability</td>
</tr>
</tbody></table>
</div>
<p>The project should demonstrate:</p>
<ul>
<li>Correct VPC, subnet, and route-table configuration.</li>
<li>SSH restricted to trusted administration access.</li>
<li>HTTPS exposed to intended users.</li>
<li>Application port 8000 not directly exposed publicly.</li>
<li>DNS records resolving to the intended public endpoint.</li>
<li>Linux firewall rules consistent with AWS security groups.</li>
<li>Connectivity verification using <code>ip</code>, <code>ss</code>, <code>dig</code>, <code>curl</code>, and <code>tcpdump</code>.</li>
<li>A troubleshooting runbook for DNS failures, timeouts, and unavailable services.</li>
</ul>
<h4 id="theory-production-readiness-checklist">Production readiness checklist</h4><p>By the end of Module 7, you should be able to configure and inspect Linux network interfaces, understand subnetting and routing, manage Netplan or NetworkManager, troubleshoot DNS, configure host firewalls safely, inspect sockets and packets, and diagnose EC2 connectivity issues.</p>
<p><strong>Key engineering principle:</strong> Network troubleshooting becomes much faster when you identify the failing layer — DNS, routing, transport, firewall, or application — instead of treating every connectivity problem as a firewall issue.</p>
<p><strong>Next module: Linux SSH &amp; Remote Access Management</strong> — OpenSSH client/server, SSH key authentication, <code>sshd_config</code>, SCP, SFTP, SSH tunneling, agent forwarding, bastion hosts, security hardening, and production SSH troubleshooting.</p>
`,headings:[{id:"theory-21-final-capstone-production-style-aws-networking",label:"21. Final capstone — Production-style AWS networking",depth:2},{id:"theory-production-readiness-checklist",label:"Production readiness checklist",depth:3}]}},n=[{id:"l_7_guide",routes:["m07/overview/s1","m07/p1/s1","m07/p1/s2","m07/p1/s3","m07/p1/s4","m07/p1/s5","m07/p1/s6","m07/p2/s1","m07/p2/s2","m07/p2/s3","m07/p3/s1","m07/p3/s2","m07/p4/s1","m07/p4/s2","m07/p4/s3","m07/p5/s1","m07/p5/s2","m07/p5/s3","m07/p5/s4","m07/p5/s5","m07/p6/s1","m07/p6/s2","m07/p6/s3","m07/p6/s4","m07/p6/s5","m07/p6/s6","m07/p7/s1","m07/p7/s2","m07/p7/s3","m07/p7/s4","m07/p7/s5","m07/p7/s6","m07/p7/s7","m07/p7/s8","m07/p8/s1","m07/p8/s2","m07/p8/s3","m07/p8/s4","m07/p8/s5","m07/p8/s6","m07/p9/s1","m07/p9/s2","m07/p9/s3","m07/p9/s4","m07/p10/s1","m07/p10/s2","m07/p10/s3","m07/p11/s1","m07/p11/s2","m07/p11/s3","m07/p11/s4","m07/p11/s5","m07/p11/s6","m07/p12/s1","m07/p12/s2","m07/p12/s3","m07/p12/s4","m07/p12/s5","m07/p13/s1","m07/p13/s2","m07/p13/s3","m07/p13/s4","m07/p13/s5","m07/p14/s1","m07/p14/s2","m07/p14/s3","m07/p14/s4","m07/p14/s5","m07/p14/s6","m07/p14/s7","m07/p14/s8","m07/p15/s1","m07/p15/s2","m07/p15/s3","m07/p15/s4","m07/p15/s5","m07/p15/s6","m07/p16/s1","m07/p16/s2","m07/p16/s3","m07/p16/s4","m07/p16/s5","m07/p17/s1","m07/p17/s2","m07/p17/s3","m07/p17/s4","m07/p17/s5","m07/p17/s6","m07/p17/s7","m07/p18/s1","m07/p18/s2","m07/p18/s3","m07/p18/s4","m07/p18/s5","m07/p18/s6","m07/p18/s7","m07/p18/s8","m07/p18/s9","m07/p19/s1","m07/p20/s1","m07/p21/s1"],characters:43367}],t={pages:e,sources:n};export{t as default,e as pages,n as sources};

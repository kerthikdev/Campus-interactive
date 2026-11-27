// User-supplied Module 7, formatted as a single complete guide.
export const module7ProvidedReference = `# Linux Administration Masterclass — Module 7: Network Management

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

## 1. Networking fundamentals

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

### 1.2 How a request reaches a server

| Request stage | Purpose |
| --- | --- |
| Client | For example, curl https://app.example.com |
| DNS resolution | Resolve the hostname to an IP address |
| Routing and network path | Select the next hop and forward packets |
| Firewalls and access controls | Host firewall, cloud controls and other filters |
| Linux application server | Listening socket and application process |

This is a simplified logical path. DNS is usually performed before the application connection, while firewall processing and routing occur at multiple points.

### 1.3 IP addresses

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

### 1.4 Public vs private IPv4 addresses

Common private IPv4 ranges are:

| Range                         | CIDR             |
| ----------------------------- | ---------------- |
| 10.0.0.0 – 10.255.255.255     | \`10.0.0.0/8\`     |
| 172.16.0.0 – 172.31.255.255   | \`172.16.0.0/12\`  |
| 192.168.0.0 – 192.168.255.255 | \`192.168.0.0/16\` |

Private IPv4 addresses are not globally routed on the public internet. They typically require NAT or another network mechanism for outbound IPv4 internet access.

Not every address outside these ranges is publicly routable; several other address blocks are reserved for special purposes.

### 1.5 CIDR and subnet masks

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

### 1.6 Subnet example: /24

| Property | Example value |
| --- | --- |
| IPv4 prefix length | /24 |
| Subnet mask | 255.255.255.0 |
| Total addresses | 256 |

Counts include network and broadcast addresses where applicable. Usable host counts depend on subnet type and provider reservations.

## 2. Linux network interfaces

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

### 2.2 Understand \`ip addr\` output

Illustrative output:

\`\`\`text
2: ens5: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 9001
    link/ether 02:11:22:33:44:55
    inet 10.0.1.25/24 scope global dynamic ens5
\`\`\`

| Field        | Meaning                                       |
| ------------ | --------------------------------------------- |
| \`ens5\`       | Interface name                                |
| \`UP\`         | Administratively enabled                      |
| \`LOWER_UP\`   | Link-layer operational state                  |
| \`mtu\`        | Maximum transmission unit                     |
| \`link/ether\` | Ethernet MAC address                          |
| \`inet\`       | IPv4 address                                  |
| \`/24\`        | Prefix length                                 |
| \`dynamic\`    | Address associated with dynamic configuration |

### 2.3 Loopback interface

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

## 3. Static IP vs DHCP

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

### 3.2 Temporary IP configuration using \`ip\`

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

## 4. \`ifconfig\` vs \`ip\`

\`ifconfig\` is part of the older \`net-tools\` suite.

The modern \`ip\` command comes from \`iproute2\` and provides a more complete interface for Linux networking.

### 4.1 Command comparison

| Task                   | Older command        | Modern command          |
| ---------------------- | -------------------- | ----------------------- |
| Show addresses         | \`ifconfig\`           | \`ip addr\`               |
| Show interfaces        | \`ifconfig -a\`        | \`ip link\`               |
| Show routes            | \`route -n\`           | \`ip route\`              |
| Enable interface       | \`ifconfig eth0 up\`   | \`ip link set eth0 up\`   |
| Disable interface      | \`ifconfig eth0 down\` | \`ip link set eth0 down\` |
| Show neighbors         | \`arp -a\`             | \`ip neigh\`              |
| Show listening sockets | \`netstat -tulnp\`     | \`ss -tulnp\`             |

### 4.2 Install legacy tools if needed

Ubuntu:

\`\`\`bash
sudo apt install net-tools
\`\`\`

Amazon Linux 2023:

\`\`\`bash
sudo dnf install net-tools
\`\`\`

For new automation and troubleshooting, prefer \`ip\` and \`ss\`.

### 4.3 Important \`ip\` subcommands

\`\`\`bash
ip addr
ip link
ip route
ip rule
ip neigh
ip -s link
\`\`\`

\`ip -s link\` shows interface counters, including errors and drops.

## 5. Ubuntu networking with Netplan

Netplan is a network configuration system used on many Ubuntu installations.

It reads YAML configuration and generates configuration for a backend such as \`systemd-networkd\` or NetworkManager.

### 5.1 Netplan architecture

| Configuration layer | Role |
| --- | --- |
| Netplan YAML | /etc/netplan/*.yaml |
| Renderer selection | Selects a backend |
| systemd-networkd | Common on servers |
| NetworkManager | Common on desktops |

### 5.2 Inspect Netplan configuration

\`\`\`bash
ls -l /etc/netplan/
\`\`\`

Inspect files:

\`\`\`bash
sudo cat /etc/netplan/*.yaml
\`\`\`

### 5.3 DHCP example

\`\`\`yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    ens5:
      dhcp4: true
\`\`\`

This is an illustrative configuration. Replace \`ens5\` with the actual interface name.

### 5.4 Static IPv4 example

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

### 5.5 Validate and apply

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

## 6. NetworkManager and \`nmcli\`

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

### 6.2 Understand devices vs connections

A **device** is an interface such as \`ens5\`.

A **connection profile** is a saved configuration that NetworkManager can activate on a device.

One device may have multiple connection profiles, although normally only an appropriate active configuration is applied at a time.

### 6.3 Inspect a connection

\`\`\`bash
nmcli connection show "System eth0"
\`\`\`

Replace the example name with an actual profile from:

\`\`\`bash
nmcli connection show
\`\`\`

### 6.4 Configure DHCP

For an appropriate test connection:

\`\`\`text
sudo nmcli connection modify "lab-connection" \\
  ipv4.method auto
\`\`\`

Activate the changed profile:

\`\`\`text
sudo nmcli connection up "lab-connection"
\`\`\`

### 6.5 Configure static IPv4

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

### 6.6 Netplan vs NetworkManager

| Netplan                                          | NetworkManager                             |
| ------------------------------------------------ | ------------------------------------------ |
| Declarative YAML configuration frontend          | Network management service                 |
| Can generate configuration for multiple backends | Manages device and connection state        |
| Common on Ubuntu servers                         | Common on desktops and RHEL-family systems |
| Commands: \`netplan generate\`, \`try\`, \`apply\`     | Commands: \`nmcli\`, \`nmtui\`                 |

They are not always alternatives. Netplan can use NetworkManager as its backend.

## 7. DNS configuration and \`/etc/resolv.conf\`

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

### 7.2 Inspect \`/etc/resolv.conf\`

\`\`\`bash
cat /etc/resolv.conf
\`\`\`

Example:

\`\`\`text
nameserver 127.0.0.53
search example.internal
\`\`\`

\`127.0.0.53\` is commonly the local \`systemd-resolved\` stub resolver address.

It does not mean that an external DNS server is listening on that address.

### 7.3 Inspect DNS configuration

\`\`\`bash
resolvectl status
\`\`\`

On systems using \`systemd-resolved\`, this shows per-link and global DNS settings.

Inspect the resolver configuration link:

\`\`\`bash
ls -l /etc/resolv.conf
\`\`\`

**Important:** \`/etc/resolv.conf\` may be generated by NetworkManager, systemd-resolved, DHCP, or cloud-init. Direct edits may be overwritten.

### 7.4 DNS record types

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

### 7.5 \`dig\`

Query a domain:

\`\`\`bash
dig example.com
\`\`\`

Query only the address:

\`\`\`bash
dig +short example.com
\`\`\`

Query a specific record:

\`\`\`bash
dig example.com MX
\`\`\`

Query a specific resolver:

\`\`\`bash
dig @1.1.1.1 example.com
\`\`\`

Trace DNS delegation:

\`\`\`bash
dig +trace example.com
\`\`\`

### 7.6 \`nslookup\` and \`host\`

\`\`\`bash
nslookup example.com
\`\`\`

\`\`\`bash
host example.com
\`\`\`

### 7.7 \`getent\` vs \`dig\`

\`\`\`bash
getent ahosts example.com
\`\`\`

\`getent\` uses the system's configured name-service mechanisms, making it useful for diagnosing what applications using the standard resolver path may see.

\`dig\` performs DNS queries directly and may produce different results.

For example, an entry in \`/etc/hosts\` may affect \`getent\` but not \`dig\`.

### 7.8 \`/etc/hosts\`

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

## 8. Linux routing tables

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

### 8.2 Longest-prefix match

Linux generally chooses the most specific matching route, subject to routing policy and table selection.

For example:

| Destination route | Prefix                    |
| ----------------- | ------------------------- |
| \`0.0.0.0/0\`       | Default                   |
| \`10.0.0.0/8\`      | Broad private network     |
| \`10.1.0.0/16\`     | More specific             |
| \`10.1.2.0/24\`     | Most specific among these |

For destination \`10.1.2.50\`, the \`/24\` route wins if the routes are in the applicable routing table and no policy changes the selection.

### 8.3 Find the route to a destination

\`\`\`bash
ip route get 8.8.8.8
\`\`\`

Example:

\`\`\`text
8.8.8.8 via 192.168.10.1 dev eth0 src 192.168.10.50
\`\`\`

This is one of the most useful commands for diagnosing incorrect routing.

### 8.4 Add a temporary route

On a disposable lab VM:

\`\`\`text
sudo ip route add 10.20.0.0/16 via 192.168.10.1
\`\`\`

Remove:

\`\`\`text
sudo ip route del 10.20.0.0/16 via 192.168.10.1
\`\`\`

These changes are usually temporary and may be overwritten by the network configuration manager.

### 8.5 Default gateway

The default gateway is the next-hop router used for destinations not covered by a more specific route.

A host can communicate with devices on its local subnet without using its default gateway, provided the link-layer configuration and network are functioning correctly.

### 8.6 Advanced routing: policy routing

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

## 9. TCP, UDP, ports and listening sockets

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

### 9.2 Inspect listening ports with \`ss\`

\`\`\`bash
sudo ss -tulnp
\`\`\`

Options:

- \`-t\`: TCP
- \`-u\`: UDP
- \`-l\`: Listening sockets
- \`-n\`: Numeric addresses and ports
- \`-p\`: Associated processes

Check port 8000:

\`\`\`bash
sudo ss -lntp '( sport = :8000 )'
\`\`\`

### 9.3 Binding to loopback vs all interfaces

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

### 9.4 Check a TCP connection

\`\`\`bash
nc -vz example.com 443
\`\`\`

Or:

\`\`\`bash
curl -v https://example.com
\`\`\`

\`curl\` provides additional information about DNS resolution, TLS negotiation, HTTP responses, and connection failures.

## 10. Linux firewall architecture

A firewall controls network traffic according to defined rules.

Linux uses the Netfilter framework for packet filtering, NAT, and related packet processing.

Modern Linux systems commonly use nftables as the underlying packet-filtering system, although iptables interfaces and compatibility layers remain widely used.

### 10.1 Firewall architecture

| Firewall layer | Role |
| --- | --- |
| Administrative interface | UFW, firewalld, iptables or nft |
| Rules and policy | Allow, reject, drop, NAT and connection tracking |
| Linux kernel Netfilter | Processes packets at networking hooks |

### 10.2 Stateful firewalls

Stateful firewalls track connection state.

For example, a firewall can allow outbound TCP connections and permit the corresponding return traffic without explicitly allowing all inbound traffic.

Connection tracking states commonly include \`NEW\`, \`ESTABLISHED\`, \`RELATED\`, and \`INVALID\`.

### 10.3 Firewall actions

| Action | Meaning                                                     |
| ------ | ----------------------------------------------------------- |
| ACCEPT | Permit matching traffic                                     |
| DROP   | Silently discard matching traffic                           |
| REJECT | Reject and normally send an error response                  |
| LOG    | Record matching traffic, often combined with another action |

## 11. UFW — Uncomplicated Firewall

UFW provides a simplified firewall management interface, commonly used on Ubuntu.

### 11.1 Inspect UFW

\`\`\`bash
sudo ufw status verbose
\`\`\`

### 11.2 Allow SSH before enabling

\`\`\`text
sudo ufw allow OpenSSH
\`\`\`

Verify that the application profile matches the actual SSH port.

For a custom SSH port, allow the correct TCP port explicitly.

### 11.3 Enable UFW

\`\`\`text
sudo ufw enable
\`\`\`

Do this only after verifying that SSH access will remain permitted and that you have a recovery method.

### 11.4 Allow web traffic

\`\`\`text
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
\`\`\`

Allow a trusted source IP to reach SSH:

\`\`\`text
sudo ufw allow from 203.0.113.10 to any port 22 proto tcp
\`\`\`

The address is an illustrative documentation IP. Replace it with the correct trusted source.

### 11.5 Deny traffic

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

### 11.6 Default policies

A common host policy is:

\`\`\`text
sudo ufw default deny incoming
sudo ufw default allow outgoing
\`\`\`

These defaults are not suitable for every host. Routers, VPN gateways, and servers with special traffic requirements need different policies.

## 12. firewalld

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

### 12.2 Allow HTTP and HTTPS

\`\`\`text
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
\`\`\`

Apply permanent configuration to runtime:

\`\`\`text
sudo firewall-cmd --reload
\`\`\`

### 12.3 Open a specific port

\`\`\`text
sudo firewall-cmd --permanent --add-port=8000/tcp
sudo firewall-cmd --reload
\`\`\`

Remove:

\`\`\`text
sudo firewall-cmd --permanent --remove-port=8000/tcp
sudo firewall-cmd --reload
\`\`\`

### 12.4 Firewalld zones

Zones represent different levels of trust and traffic policy.

Examples include \`public\`, \`home\`, \`internal\`, and \`trusted\`.

A zone's actual rules depend on its configuration. Do not assume a zone is safe based only on its name.

### 12.5 Runtime vs permanent

| Runtime                          | Permanent                 |
| -------------------------------- | ------------------------- |
| Affects current running firewall | Stored configuration      |
| May be lost on reload/restart    | Survives reload/restart   |
| Useful for temporary tests       | Useful for durable policy |

**Important:** Amazon Linux 2023 does not necessarily have firewalld installed or active by default. Check the host before using \`firewall-cmd\`.

## 13. iptables and nftables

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

### 13.2 Important chains

| Chain   | Purpose                             |
| ------- | ----------------------------------- |
| INPUT   | Packets destined for the local host |
| OUTPUT  | Packets generated locally           |
| FORWARD | Packets routed through the host     |

### 13.3 Example iptables rule

Allow TCP port 8080:

\`\`\`text
sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
\`\`\`

This appends a rule to the INPUT chain.

**Warning:** Appending an ACCEPT rule after an earlier matching DROP or REJECT rule may not allow the traffic. Rule order matters.

### 13.4 nftables

Inspect nftables rules:

\`\`\`bash
sudo nft list ruleset
\`\`\`

nftables provides tables, chains, sets, maps, and expressive matching capabilities.

For new low-level Linux firewall implementations, nftables is generally preferable to building new complex rulesets around legacy iptables syntax.

### 13.5 Avoid mixing firewall managers

Docker, Kubernetes, UFW, firewalld, iptables and nftables may all interact with the host's packet filtering.

Directly modifying rules without understanding the active management system can break container networking, NAT, or application access.

Choose a clear owner for host firewall policy and inspect existing rules before modifying them.

## 14. Connectivity troubleshooting tools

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

### 14.2 \`traceroute\`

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

### 14.3 \`tracepath\`

\`\`\`bash
tracepath example.com
\`\`\`

Useful for investigating paths and potential MTU-related issues.

### 14.4 \`dig\`

\`\`\`bash
dig example.com
\`\`\`

Use it to determine whether DNS is returning the expected records.

### 14.5 \`curl\`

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

### 14.6 \`ss\`

\`\`\`bash
sudo ss -tulnp
\`\`\`

Inspect established TCP connections:

\`\`\`bash
ss -tn state established
\`\`\`

### 14.7 \`nc\`

\`\`\`bash
nc -vz example.com 443
\`\`\`

Useful for testing whether a TCP connection can be established.

### Tool selection

| Symptom                    | First useful tools                             |
| -------------------------- | ---------------------------------------------- |
| No IP address              | \`ip addr\`, \`nmcli\`, \`networkctl\`               |
| No route                   | \`ip route\`, \`ip route get\`                     |
| DNS failure                | \`resolvectl\`, \`getent\`, \`dig\`                  |
| Port not listening         | \`ss\`, \`systemctl\`, \`journalctl\`                |
| TCP connection fails       | \`nc\`, \`curl\`, firewall inspection              |
| Unexpected path            | \`traceroute\`, \`tracepath\`, \`ip route\`          |
| Intermittent network issue | \`ping\`, \`mtr\`, packet capture                  |
| Suspected packet loss      | Interface counters, \`tcpdump\`, network metrics |

## 15. Packet capture with \`tcpdump\`

\`tcpdump\` captures and displays packets observed on a network interface.

It is one of the most valuable tools for advanced Linux network troubleshooting.

### 15.1 List interfaces

\`\`\`bash
sudo tcpdump -D
\`\`\`

### 15.2 Capture ICMP traffic

\`\`\`bash
sudo tcpdump -ni any icmp
\`\`\`

### 15.3 Capture traffic on port 443

\`\`\`bash
sudo tcpdump -ni any 'tcp port 443'
\`\`\`

### 15.4 Capture DNS traffic

\`\`\`bash
sudo tcpdump -ni any 'port 53'
\`\`\`

### 15.5 Save a packet capture

\`\`\`bash
sudo tcpdump -ni any -c 100 -w /tmp/network-debug.pcap
\`\`\`

\`-c 100\` stops after 100 captured packets.

Packet captures may contain credentials, tokens, internal addresses, or application data. Protect and retain them according to your organization's security policies.

### 15.6 Understanding the TCP handshake

\`\`\`text
Client -> Server: SYN
Server -> Client: SYN-ACK
Client -> Server: ACK
\`\`\`

Simplified TCP three-way handshake. Once established, the connection can exchange application data.

If you observe outgoing SYN packets but no SYN-ACK responses, possible causes include routing problems, filtering, server unavailability, or return-path problems.

If the server responds with RST, the destination may be rejecting the connection or no suitable listener exists.

Packet capture evidence should be interpreted together with routing, firewall, and application state.

## 16. AWS EC2 networking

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

### 16.2 Security groups vs network ACLs

| Security group                                           | Network ACL                                 |
| -------------------------------------------------------- | ------------------------------------------- |
| Stateful                                                 | Stateless                                   |
| Associated with ENIs                                     | Associated with subnets                     |
| Allow rules                                              | Allow and deny rules                        |
| Return traffic automatically tracked for supported flows | Return traffic must be explicitly permitted |
| Common for instance-level network access policy          | Additional subnet-level traffic controls    |

### 16.3 Common EC2 access requirements

For a public web server:

| Port | Protocol | Typical source                                  |
| ---- | -------- | ----------------------------------------------- |
| 22   | TCP      | Trusted admin IP or approved management network |
| 80   | TCP      | Public internet, if serving HTTP                |
| 443  | TCP      | Public internet, if serving HTTPS               |
| 8000 | TCP      | Usually internal only                           |
| 5432 | TCP      | Approved application tier only                  |

For production, avoid exposing databases or internal application ports directly to the public internet.

### 16.4 Public IP vs private IP

An EC2 instance typically uses private IP addressing inside its VPC.

A public IPv4 address or Elastic IP can provide internet reachability through AWS networking, provided routes and access controls permit it.

An Elastic IP is not a Linux interface address you normally assign manually inside the instance.

### 16.5 Common EC2 connection failure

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

## 17. Production network troubleshooting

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

### Scenario 2 — IP connectivity works but DNS fails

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

### Scenario 3 — Application runs but port is inaccessible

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

### Scenario 4 — Connection refused vs timeout

| Symptom                | Common interpretation                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| Connection refused     | Destination or intermediary actively rejected the connection, often because no listener exists |
| Connection timed out   | No successful connection response within the timeout                                           |
| DNS resolution failure | Name could not be resolved through the configured resolver path                                |
| TLS certificate error  | Network connection may work, but certificate validation failed                                 |
| HTTP 502               | Gateway or reverse proxy could not obtain a valid upstream response                            |

These are diagnostic clues, not definitive root causes.

### Scenario 5 — Intermittent connectivity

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

### Scenario 6 — Wrong routing table

Inspect:

\`\`\`bash
ip route
ip rule
ip route get 10.20.1.10
\`\`\`

Look for an incorrect default route, overly broad static route, policy routing rule, or unexpected source address.

On multi-interface hosts, asymmetric routing can cause connections to fail even when both interfaces appear healthy.

### Scenario 7 — Firewall rule blocks a service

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

## 18. Hands-on networking labs

Use a disposable Linux VM or an isolated lab network. For AWS labs, use a test EC2 instance and maintain a recovery path.

**Linux networking lab tracker**

Nine practical labs, with 45 tasks in total.

### Lab 1 · Interface and IP discovery

- Identify all network interfaces

- Inspect IPv4 and IPv6 addresses

- Find MAC addresses and MTU values

- Identify the active interface

- Explain loopback vs external interfaces

### Lab 2 · IP and subnetting

- Calculate /24 and /26 subnets

- Identify network and broadcast addresses

- Inspect the current default gateway

- Add and remove a temporary lab IP

- Verify interface state

### Lab 3 · Netplan or NetworkManager

- Identify the active network manager

- Inspect existing connection configuration

- Create a test network configuration

- Validate configuration before applying

- Verify IP, gateway and DNS settings

### Lab 4 · DNS troubleshooting

- Inspect /etc/resolv.conf

- Query DNS with dig

- Compare dig and getent results

- Inspect systemd-resolved settings where applicable

- Diagnose a simulated DNS failure

### Lab 5 · Routing

- Inspect the main routing table

- Find a route using ip route get

- Create a temporary route in an isolated lab

- Inspect policy routing rules

- Remove the temporary route

### Lab 6 · Firewalls

- Identify the active firewall backend

- Inspect current firewall rules

- Create a restricted test-port rule

- Verify allowed and blocked traffic

- Remove the test rule safely

### Lab 7 · Connectivity and packet capture

- Test ICMP connectivity

- Trace a network path

- Test a TCP port using nc

- Inspect listening sockets using ss

- Capture a TCP handshake using tcpdump

### Lab 8 · AWS EC2 networking

- Inspect EC2 private and public IP information

- Review subnet routing

- Review security group rules

- Verify SSH and HTTP reachability

- Diagnose a simulated application connectivity issue

### Lab 9 · Incident response

- Investigate a DNS failure

- Diagnose a connection timeout

- Investigate a connection refused error

- Trace a blocked application port

- Write a root cause analysis and prevention plan

 

## 19. Networking interview questions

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

## 20. Essential command reference

| Category             | Commands                                           |
| -------------------- | -------------------------------------------------- |
| Interfaces           | \`ip addr\`, \`ip link\`, \`ip -s link\`                 |
| IP configuration     | \`ip addr add\`, \`ip addr del\`                       |
| Routing              | \`ip route\`, \`ip route get\`, \`ip rule\`              |
| Neighbor discovery   | \`ip neigh\`                                         |
| Ubuntu configuration | \`netplan generate\`, \`netplan try\`, \`netplan apply\` |
| NetworkManager       | \`nmcli\`, \`nmtui\`                                   |
| DNS                  | \`dig\`, \`nslookup\`, \`host\`, \`getent\`, \`resolvectl\`  |
| TCP/UDP sockets      | \`ss\`, \`nc\`                                         |
| Connectivity         | \`ping\`, \`traceroute\`, \`tracepath\`, \`mtr\`           |
| HTTP/TLS             | \`curl\`, \`openssl s_client\`                         |
| UFW                  | \`ufw status\`, \`allow\`, \`deny\`, \`delete\`            |
| firewalld            | \`firewall-cmd\`                                     |
| iptables             | \`iptables -L\`, \`iptables -S\`                       |
| nftables             | \`nft list ruleset\`                                 |
| Packet capture       | \`tcpdump\`                                          |
| Service logs         | \`journalctl\`, \`systemctl\`                          |

## 21. Final capstone — Production-style AWS networking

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
`;

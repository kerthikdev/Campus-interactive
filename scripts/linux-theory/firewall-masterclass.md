# Linux Administration Masterclass — Module 20: Firewall Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Firewall management** is the process of defining, implementing, monitoring, and maintaining network traffic rules that protect Linux servers, applications, containers, and cloud infrastructure.

A firewall decides which network packets are permitted, rejected, dropped, or forwarded based on rules.

For a DevOps or Cloud Engineer, knowing how to open port 80 or 443 is not enough. You must understand **packet flow, stateful filtering, firewall policies, network segmentation, Docker networking, AWS security groups, and safe rule changes on remote production servers**.

## What you will learn

| Section | Topic                          | Practical outcome                              |
| ------- | ------------------------------ | ---------------------------------------------- |
| 1       | Firewall fundamentals          | Understand packet filtering                    |
| 2       | TCP/IP and connection tracking | Explain how rules affect traffic               |
| 3       | Netfilter architecture         | Understand Linux firewall internals            |
| 4       | UFW                            | Manage Ubuntu firewall rules                   |
| 5       | firewalld                      | Manage zone-based policies                     |
| 6       | nftables                       | Implement advanced Linux filtering             |
| 7       | iptables                       | Understand legacy and compatibility interfaces |
| 8       | Default-deny policies          | Design least-privilege network access          |
| 9       | AWS firewalls                  | Configure security groups and NACLs            |
| 10      | Docker and Kubernetes          | Secure container networking                    |
| 11      | Firewall logging               | Investigate denied connections                 |
| 12      | Automation                     | Manage firewall rules as code                  |
| 13      | Production troubleshooting     | Diagnose connectivity failures                 |
| 14      | Practical labs                 | Build real operational skills                  |
| 15      | Interview preparation          | Explain production firewall design             |

## 1. What is a firewall?

A firewall is a security control that evaluates network traffic against configured rules.

For example, a Linux server may need to permit:

- HTTPS on TCP port 443.
- HTTP on TCP port 80, if required for redirects or application access.
- SSH on TCP port 22, but only from approved administrator addresses.

It should normally block unnecessary inbound traffic to database and internal application ports.

### 1.1 Example: Web application firewall policy

Consider an EC2 instance running Nginx and a Python application.

**Internet clients**

HTTP, HTTPS, SSH connection attempts

**Firewall policy**

TCP 443 — HTTPS

 Allow

TCP 22 — Trusted IP only

 Conditional

TCP 5432 — Public access

 Deny

TCP 8000 — Public access

 Deny

**Protected Linux server**

Nginx → Python application → database

This illustrates the principle of **least-privilege network access**: permit only the traffic necessary for the system to function.

### 1.2 Firewall actions

| Action | Meaning                                                   |
| ------ | --------------------------------------------------------- |
| ACCEPT | Permit matching packets                                   |
| DROP   | Silently discard matching packets                         |
| REJECT | Refuse matching traffic with an appropriate response      |
| LOG    | Record matching traffic, subject to logging configuration |
| DNAT   | Modify destination address or port                        |
| SNAT   | Modify source address or port                             |

A packet may pass through multiple rules, chains, tables, and network controls before reaching an application.

### 1.3 DROP vs REJECT

**DROP** discards traffic without sending a rejection response.

**REJECT** explicitly informs the sender that the traffic was rejected, usually through an ICMP response or TCP reset where appropriate.

For an administrator troubleshooting connectivity:

- DROP often looks like a timeout.
- REJECT can result in a quicker connection failure.

However, timeouts and connection refusals can have other causes. The observed error alone does not prove which firewall action was used.

### 1.4 Types of firewalls

| Firewall type                  | Primary function                                         |
| ------------------------------ | -------------------------------------------------------- |
| Stateless packet filter        | Evaluate packets without tracking connection state       |
| Stateful firewall              | Track connections and apply rules using connection state |
| Host firewall                  | Protect a particular operating system                    |
| Network firewall               | Filter traffic across network boundaries                 |
| Web Application Firewall (WAF) | Inspect HTTP-related application-layer traffic           |
| Cloud security group           | Control traffic to supported cloud resources             |

A Linux host firewall and a web application firewall solve different problems.

For example, allowing TCP 443 does not protect an application from SQL injection or malicious HTTP requests.

## 2. TCP, UDP, ports, and connection tracking

Before writing firewall rules, understand what the rules are matching.

### 2.1 Five-tuple

A network flow is commonly identified using five values:

```
Source IP
Destination IP
Source port
Destination port
Protocol
```

Example:

```
Source IP:         203.0.113.10
Source port:       52144
Destination IP:    10.0.1.20
Destination port:  443
Protocol:          TCP
```

The firewall uses these and potentially other packet, interface, and state attributes to make a decision.

### 2.2 TCP connection establishment

The basic TCP handshake is:

```
Client                        Server
  |                              |
  | -------- SYN --------------> |
  |                              |
  | <------ SYN-ACK ------------ |
  |                              |
  | -------- ACK --------------> |
  |                              |
  |       TCP established        |
```

A stateful firewall can recognize packets belonging to existing connections.

### 2.3 Connection tracking

Linux commonly uses `conntrack` to track connection state.

Important states include:

| State       | Meaning                                              |
| ----------- | ---------------------------------------------------- |
| NEW         | A new connection or flow is being established        |
| ESTABLISHED | Traffic belongs to an established tracked connection |
| RELATED     | Traffic is associated with an existing connection    |
| INVALID     | Traffic cannot be classified as a valid tracked flow |

A typical stateful rule permits established and related traffic:

```
ct state established,related accept
```

This is why a server can often send responses to allowed incoming requests without requiring a separate rule for every ephemeral client port.

### 2.4 Inspect connection tracking

If installed:

```
sudo conntrack -L
```

Count connection-tracking entries:

```
sudo conntrack -C
```

Depending on your kernel, network configuration, and privileges, the connection-tracking table may be accessible through other interfaces as well.

### 2.5 Why this matters in production

Suppose a web server accepts incoming TCP 443.

A client connects using source port 52144.

A stateful firewall recognizes the response as part of the allowed connection.

You generally do not need a separate inbound rule permitting every possible client source port.

**Interview insight:** Understand the difference between an inbound rule allowing a new connection and the return traffic for that established connection.

## 3. Linux Netfilter architecture

Linux firewall functionality is primarily implemented through the kernel's **Netfilter** framework.

UFW, firewalld, nftables, and iptables are not four unrelated firewall engines.

They are management tools and interfaces that configure packet filtering through Linux kernel networking facilities.

### 3.1 Simplified architecture

UFW

firewalld

nft / iptables

**Kernel firewall subsystem**

Netfilter, nftables/iptables-compatible facilities, conntrack

**Packet decision**

Accept, drop, reject, log, translate or forward

### 3.2 Important packet paths

In a simplified IPv4/IPv6 host networking model:

- `INPUT` applies to packets destined for the local machine.
- `OUTPUT` applies to locally generated packets.
- `FORWARD` applies to packets routed through the machine.

Netfilter also has earlier and later hooks such as `PREROUTING` and `POSTROUTING`.

### 3.3 Why INPUT and FORWARD matter

Imagine a host running two workloads.

**Workload A:** Nginx listens directly on the host.

Inbound traffic to Nginx commonly passes through the host's local input path.

**Workload B:** A Docker container publishes a port using NAT.

The inbound packet may be translated and forwarded to the container rather than handled like traffic destined for an ordinary host process.

Consequently, an `INPUT` firewall rule does not necessarily control the container-published port.

This distinction is fundamental to container security.

### 3.4 Firewall management tools compared

| Tool                | Typical environment                       | Best use                              |
| ------------------- | ----------------------------------------- | ------------------------------------- |
| UFW                 | Ubuntu                                    | Straightforward host filtering        |
| firewalld           | RHEL-family and other Linux distributions | Zones, services, dynamic policy       |
| nftables            | Modern Linux                              | Fine-grained packet filtering and NAT |
| iptables            | Older deployments and compatibility use   | Legacy rule management                |
| AWS security groups | AWS VPC                                   | Cloud resource traffic controls       |

**Best practice:** Identify which firewall manager owns the active rules. Avoid independently changing nftables, iptables, UFW, and firewalld rules on the same host without understanding their interaction.

## 4. UFW — Ubuntu firewall management

UFW stands for **Uncomplicated Firewall**.

It provides a simpler interface for common Linux firewall configurations.

Ubuntu documents UFW as its standard firewall configuration tool, although availability and enabled status depend on the installation. 





### 4.1 Install UFW

```
sudo apt update
sudo apt install -y ufw
```

Check its status:

```
sudo ufw status verbose
```

Example:

```
Status: inactive
```

An inactive UFW configuration does not prove that there are no other firewall controls on the server.

### 4.2 Configure the default policy

Common host policy:

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

This blocks unsolicited inbound traffic unless an allow rule matches.

It generally permits outbound traffic.

For high-security environments, outbound access may also need restrictions, but this requires careful dependency analysis.

### 4.3 Allow SSH from a trusted IP

Use an address you actually control:

```
sudo ufw allow from 203.0.113.10 \
  to any port 22 proto tcp
```

This documentation address must be replaced with your trusted administrative public IP.

Before enabling the firewall on an EC2 instance, verify you have a working management path and a way to recover if rules are incorrect.

### 4.4 Allow HTTP and HTTPS

```
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

If HTTP is not required, do not open port 80 unnecessarily.

### 4.5 Enable UFW

Only after establishing required access rules and a recovery route:

```
sudo ufw enable
```

Verify:

```
sudo ufw status numbered
```

### 4.6 Deny a specific port

```
sudo ufw deny 8000/tcp
```

Note that rule order and other allow rules can affect the final decision. For an internal application, preventing public exposure through its binding address and upstream security controls is often simpler.

### 4.7 Delete a rule

List numbered rules:

```
sudo ufw status numbered
```

Then:

```
sudo ufw delete 3
```

The number is illustrative. Verify the actual rule carefully because numbering changes after deletions.

Alternatively:

```
sudo ufw delete allow 443/tcp
```

This removes a matching rule if present.

### 4.8 Restrict traffic by source subnet

Allow an internal application from a specific private subnet:

```
sudo ufw allow from 10.0.2.0/24 \
  to any port 8000 proto tcp
```

This is useful when a private network contains approved application clients.

### 4.9 Restrict by network interface

Example:

```
sudo ufw allow in on eth0 to any port 443 proto tcp
```

Replace `eth0` with the actual interface name:

```
ip -br link
```

### 4.10 UFW logging

Enable logging:

```
sudo ufw logging on
```

Inspect relevant logs:

```
sudo journalctl -k -b | grep 'UFW'
```

Some Ubuntu systems also write:

```
/var/log/ufw.log
```

depending on logging configuration.

### 4.11 UFW command summary

| Command                     | Purpose                 |
| --------------------------- | ----------------------- |
| `ufw status`                | Display status          |
| `ufw status numbered`       | List numbered rules     |
| `ufw status verbose`        | Display detailed status |
| `ufw allow 443/tcp`         | Allow HTTPS             |
| `ufw deny 8000/tcp`         | Deny port               |
| `ufw delete ...`            | Delete a rule           |
| `ufw default deny incoming` | Default-deny inbound    |
| `ufw logging on`            | Enable logging          |
| `ufw reload`                | Reload UFW rules        |
| `ufw enable`                | Enable UFW              |
| `ufw disable`               | Disable UFW             |

Disabling a firewall is not an acceptable routine solution to an application connectivity problem.

## 5. firewalld — Zone-based firewall management

`firewalld` provides a dynamic firewall management interface used by several Linux distributions.

It supports zones, named services, ports, source-based rules, and more advanced policies.

### 5.1 What is a zone?

A zone defines a level of trust and associated filtering behavior for traffic associated with interfaces or sources.

Common zone names include:

| Zone       | General purpose                                   |
| ---------- | ------------------------------------------------- |
| `public`   | Untrusted public networks                         |
| `home`     | Home networks                                     |
| `work`     | Workplace networks                                |
| `internal` | Internal networks                                 |
| `trusted`  | Highly trusted traffic                            |
| `drop`     | Drop incoming traffic under its zone policy       |
| `block`    | Reject unauthorized traffic under its zone policy |

Do not assume a zone name guarantees a particular final rule set; zones can be customized.

### 5.2 Install on Amazon Linux 2023 where appropriate

Check availability:

```
sudo dnf info firewalld
```

Install:

```
sudo dnf install -y firewalld
```

Before enabling it on a remotely managed server, review existing networking and Docker configuration.

Start only when the intended rules and recovery path are ready:

```
sudo systemctl enable --now firewalld
```

### 5.3 Inspect zones

```
sudo firewall-cmd --state
```

```
sudo firewall-cmd --get-active-zones
```

```
sudo firewall-cmd --list-all
```

### 5.4 Allow HTTPS

First determine which zone applies to the relevant interface.

For a host using the `public` zone:

```
sudo firewall-cmd --zone=public \
  --add-service=https
```

This modifies the runtime configuration.

Persist it:

```
sudo firewall-cmd --runtime-to-permanent
```

Or add it directly to the permanent configuration:

```
sudo firewall-cmd --permanent \
  --zone=public \
  --add-service=https
```

Then reload:

```
sudo firewall-cmd --reload
```

The official firewalld documentation distinguishes runtime rules from permanent configuration. 





### 5.5 Open a custom port

For a lab application on TCP 8000:

```
sudo firewall-cmd --zone=public \
  --add-port=8000/tcp
```

Avoid opening internal application ports publicly in production unless required.

### 5.6 Remove a port

```
sudo firewall-cmd --zone=public \
  --remove-port=8000/tcp
```

If you also added it permanently, remove the permanent rule and reload.

### 5.7 Allow SSH only from an approved source

A rich rule can restrict SSH to an IP address:

```
sudo firewall-cmd --zone=public \
  --add-rich-rule='rule family="ipv4" source address="203.0.113.10/32" port port="22" protocol="tcp" accept'
```

**Critical:** This does not automatically remove an existing broad SSH allow rule.

If the zone already allows `ssh` from every source, you must carefully remove that broader access after confirming the restricted rule works.

Do not perform this remotely without a recovery mechanism.

### 5.8 View all rules

```
sudo firewall-cmd --zone=public --list-all
```

Inspect rich rules:

```
sudo firewall-cmd --zone=public \
  --list-rich-rules
```

### 5.9 firewalld best practices

- Identify active zones before editing.
- Understand runtime vs permanent changes.
- Prefer named services for well-known protocols when practical.
- Restrict management access by source.
- Avoid unplanned changes to interfaces or zone assignments.
- Verify changes from a separate client.
- Do not assume the host firewall controls Docker-published traffic exactly like ordinary host traffic.

## 6. nftables — Modern Linux packet filtering

`nftables` is the modern Linux framework for configuring packet filtering, classification, and network address translation through its userspace tool and kernel facilities.

It allows administrators to define tables, chains, sets, maps, and rules.

### 6.1 nftables concepts

| Concept | Meaning                                           |
| ------- | ------------------------------------------------- |
| Table   | Container for chains and related firewall objects |
| Chain   | Ordered set of rules                              |
| Rule    | Match criteria and associated action              |
| Hook    | Packet-processing point                           |
| Family  | Protocol family such as `ip`, `ip6`, or `inet`    |
| Set     | Collection of values for efficient matching       |
| Policy  | Default behavior for a base chain                 |

### 6.2 Inspect rules

```
sudo nft list ruleset
```

Do this before modifying firewall rules.

### 6.3 Simple nftables ruleset

This example is appropriate for a controlled **isolated lab**, not for blindly replacing a live production firewall.

```
table inet lab_filter {
    chain input {
        type filter hook input priority 0;
        policy drop;

        iifname "lo" accept

        ct state established,related accept

        ip protocol icmp accept
        ip6 nexthdr ipv6-icmp accept

        ip saddr 203.0.113.10 tcp dport 22 accept

        tcp dport { 80, 443 } accept
    }

    chain forward {
        type filter hook forward priority 0;
        policy drop;
    }

    chain output {
        type filter hook output priority 0;
        policy accept;
    }
}
```

This example illustrates:

- Default-deny incoming and forwarded packets.
- Allowing loopback traffic.
- Accepting established and related connections.
- Permitting selected ICMP traffic.
- Restricting SSH to an approved IPv4 source.
- Allowing HTTP and HTTPS.
- Allowing locally generated outbound traffic.

**Important limitations:** Real hosts may require additional DHCP, IPv6 Neighbor Discovery, routing, VPN, monitoring, container, or service-specific rules. ICMPv6 handling especially requires care.

The nftables documentation explains hooks, tables, chains, and stateful connection matching. 





### 6.4 Validate syntax

Save a lab ruleset to:

```
/tmp/lab-firewall.nft
```

Check syntax without applying:

```
sudo nft -c -f /tmp/lab-firewall.nft
```

Even syntactically valid rules can block legitimate traffic.

### 6.5 Do not flush production rules blindly

Avoid executing:

```
sudo nft flush ruleset
```

on a host where other systems manage firewall rules.

This can remove rules required by Docker, Kubernetes, VPN software, NAT, and security controls.

### 6.6 nftables rule order

A chain evaluates rules according to its configured ordering and verdict behavior.

However, an `accept` verdict in one base chain does not necessarily override a `drop` verdict in another base chain that processes the same packet.

For complex systems, review the complete ruleset and all relevant hooks rather than assuming that one matching allow rule guarantees access.

## 7. iptables — Legacy and compatibility firewall management

`iptables` remains important because many Linux environments, scripts, and tutorials still use its command-line interface.

On modern distributions, the `iptables` command may use an nftables-compatible backend rather than the older legacy backend.

Check:

```
iptables --version
```

### 7.1 Inspect IPv4 filtering rules

```
sudo iptables -L -n -v
```

Inspect rule syntax:

```
sudo iptables -S
```

Inspect IPv6 rules:

```
sudo ip6tables -S
```

### 7.2 Common iptables chains

| Chain   | Role                                |
| ------- | ----------------------------------- |
| INPUT   | Traffic destined for the local host |
| OUTPUT  | Locally generated traffic           |
| FORWARD | Traffic routed through the host     |

Other tables, including NAT-related tables, have their own chains.

### 7.3 Example allow rule

In a disposable lab:

```
sudo iptables -A INPUT -p tcp \
  --dport 443 -j ACCEPT
```

`-A` appends a rule.

A rule appended below an earlier matching DROP or REJECT rule may never be reached.

### 7.4 Stateful matching

```
sudo iptables -A INPUT \
  -m conntrack \
  --ctstate ESTABLISHED,RELATED \
  -j ACCEPT
```

Again, rule position matters.

### 7.5 Why learn iptables if nftables exists?

Because you'll encounter:

- Older Linux servers.
- Firewall troubleshooting guides.
- Existing automation scripts.
- Docker networking configurations.
- Compatibility interfaces.
- Legacy incident runbooks.

For new, low-level firewall designs, nftables is generally the more modern direction, but the correct choice should follow your distribution, orchestration system, and support requirements.

## 8. Designing production firewall policies

A production firewall policy should be driven by application architecture, not a random list of open ports.

### 8.1 Example three-tier application

Suppose you have:

- A public web frontend.
- A private application tier.
- A private PostgreSQL database.

The required communication might be:

```
Internet
   |
   | HTTPS 443
   v
Load Balancer
   |
   | Application port 8000
   v
Private application servers
   |
   | PostgreSQL 5432
   v
Private database
```

### 8.2 Firewall rule matrix

| Source                 | Destination                 | Port                   | Action          |
| ---------------------- | --------------------------- | ---------------------- | --------------- |
| Internet               | Public load balancer        | TCP 443                | Allow           |
| Approved admin network | Management endpoint         | TCP 22, if SSH is used | Allow           |
| Load balancer          | Application servers         | TCP 8000               | Allow           |
| Application servers    | Database                    | TCP 5432               | Allow           |
| Internet               | Database                    | TCP 5432               | Deny            |
| Internet               | Application server directly | TCP 8000               | Deny            |
| Other sources          | Unapproved ports            | Any                    | Deny by default |

A firewall rule matrix is a useful design artifact for infrastructure reviews.

### 8.3 Inbound vs outbound traffic

**Inbound rules** govern traffic entering a network interface or resource from another system.

**Outbound rules** govern traffic leaving that interface or resource.

In production, outbound traffic may include:

- DNS queries.
- Software repository access.
- Container image registry access.
- Database connections.
- Monitoring and logging exports.
- AWS service API requests.

Blocking all outbound traffic without understanding these dependencies can cause widespread failures.

### 8.4 Default-deny rules

A default-deny inbound policy is often appropriate.

But successful default-deny configuration requires explicitly allowing all necessary dependencies and management flows.

It also requires IPv4 and IPv6 review. Securing only IPv4 while leaving public IPv6 traffic unrestricted can create an unintended exposure.

### 8.5 CIDR fundamentals

CIDR notation defines IP address ranges.

Examples:

| CIDR              | Meaning                            |
| ----------------- | ---------------------------------- |
| `203.0.113.10/32` | One IPv4 address                   |
| `10.0.2.0/24`     | 256 IPv4 addresses in the block    |
| `10.0.0.0/16`     | 65,536 IPv4 addresses in the block |
| `0.0.0.0/0`       | All IPv4 addresses                 |
| `::/0`            | All IPv6 addresses                 |

A `/32` restriction is useful for a stable trusted administrator address.

A broad `0.0.0.0/0` rule may be appropriate for public HTTPS, but usually not for administrative SSH.

## 9. AWS Security Groups vs Network ACLs

In AWS, network firewall management happens at multiple layers.

The two fundamental AWS VPC mechanisms are:

- Security groups
- Network access control lists (NACLs)

### 9.1 Security groups

Security groups control allowed inbound and outbound traffic for associated network interfaces.

They are **stateful**: response traffic for tracked connections is automatically permitted under the applicable connection-tracking behavior. 





### 9.2 Network ACLs

Network ACLs operate at the subnet boundary.

They are **stateless**, so traffic in each direction must be explicitly permitted by the applicable rules. 





### 9.3 Comparison

| Feature         | Security group                                      | Network ACL                  |
| --------------- | --------------------------------------------------- | ---------------------------- |
| Association     | Network interface                                   | Subnet                       |
| Stateful        | Yes                                                 | No                           |
| Rules           | Allow rules                                         | Allow and deny rules         |
| Rule evaluation | Evaluate applicable rules together                  | Numbered rules, in order     |
| Return traffic  | Generally automatically permitted for tracked flows | Must be explicitly permitted |
| Common use      | Resource-level access control                       | Subnet-level filtering       |

### 9.4 AWS EC2 firewall architecture

**Internet client**

**VPC route and subnet boundary**

Routing + network ACL filtering

**EC2 security group**

Allows approved ingress and egress

**Linux host firewall**

UFW, firewalld or nftables

**Application listener**

For example, Nginx on TCP 443

This is a simplified inbound path. Other components such as load balancers, NAT, VPC endpoints, and additional routing controls may also apply.

### 9.5 Example security group policy

For an EC2 web server:

| Type        | Protocol | Port | Source                       |
| ----------- | -------- | ---- | ---------------------------- |
| SSH         | TCP      | 22   | Approved admin address `/32` |
| HTTP        | TCP      | 80   | `0.0.0.0/0`, if required     |
| HTTPS       | TCP      | 443  | `0.0.0.0/0`                  |
| Application | TCP      | 8000 | No direct public ingress     |
| PostgreSQL  | TCP      | 5432 | No direct public ingress     |

For a load-balanced deployment, permit application traffic from the load balancer's security group rather than from the entire internet.

### 9.6 Check security groups with AWS CLI

```
aws ec2 describe-security-groups \
  --group-ids sg-0123456789abcdef0
```

The group ID is illustrative.

In production, prefer applying changes through reviewed Terraform or another approved infrastructure-as-code workflow.

### 9.7 NACLs and ephemeral ports

Because NACLs are stateless, return traffic must be considered explicitly.

For a client making a TCP connection, the response commonly travels to the client's ephemeral source port.

The required NACL rules depend on the direction of traffic, the client operating system, and the architecture.

Don't copy a generic ephemeral port range without validating the client or server behavior and the actual flow.

## 10. Docker firewall management

This is one of the most important advanced firewall topics for DevOps Engineers.

### 10.1 Publishing Docker ports

Consider:

```
docker run -d \
  --name myapp \
  -p 8000:8000 \
  myapp:latest
```

On a typical Docker bridge configuration, omitting the host bind address publishes the port on all relevant host addresses by default.

That can make the container service accessible externally if upstream network controls permit it.

### 10.2 Docker and UFW interaction

Docker manages firewall and NAT rules for container networking.

For published ports, traffic may be redirected before it reaches the normal UFW INPUT filtering path.

Docker's official documentation explicitly warns that published container ports can bypass UFW's expected filtering behavior. 





### 10.3 Safer localhost publishing

If Nginx runs on the EC2 host and proxies to Docker, bind the application port to loopback:

```
docker run -d \
  --name myapp \
  -p 127.0.0.1:8000:8000 \
  myapp:latest
```

Then configure Nginx to reach:

```
http://127.0.0.1:8000
```

For modern Docker releases, this generally avoids exposing that published port through the host's external addresses under standard bridge-network settings. Verify your Docker version and network configuration, particularly on older installations.

### 10.4 Docker firewall troubleshooting

Inspect published ports:

```
docker ps
```

Inspect Docker's port mapping:

```
docker port myapp
```

Inspect listening sockets:

```
sudo ss -lntp
```

Inspect complete relevant firewall configuration using the firewall tools active on the host.

### 10.5 Docker-specific firewall policy

Depending on the Docker backend and release, additional user filtering may be implemented through the supported `DOCKER-USER` chain or nftables-compatible policies.

Do not blindly insert iptables rules without establishing which Docker firewall backend is active.

**Production recommendation:** Combine restricted container port publishing with cloud security groups, approved Docker firewall configuration, and a reverse proxy or load balancer.

## 11. Kubernetes network security

Kubernetes has a different networking model from a single Docker host.

By default, pod connectivity is influenced by the cluster networking implementation and any configured NetworkPolicies.

### 11.1 Kubernetes NetworkPolicy

A NetworkPolicy defines allowed traffic for selected pods.

For example, an application API may accept traffic only from frontend pods.

Simplified policy:

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-ingress
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 8000
```

This policy selects pods labeled `app: api` and restricts their ingress to matching frontend pods in the same namespace on TCP port 8000, subject to other applicable policies.

### 11.2 Important limitation

Kubernetes NetworkPolicy rules require enforcement by a compatible Container Network Interface implementation.

Simply creating a policy object does not guarantee network isolation if the cluster networking solution does not implement the relevant policy features.

### 11.3 Kubernetes firewall layers

| Layer       | Security control                            |
| ----------- | ------------------------------------------- |
| Cloud VPC   | Security groups, NACLs, routing             |
| Worker node | Host firewall and node networking           |
| Pod network | Kubernetes NetworkPolicy                    |
| Application | Authentication, authorization, TLS          |
| Ingress     | Load balancer and ingress-controller policy |

For larger production clusters, tools such as Cilium or Calico may provide extended network policy and observability capabilities, depending on deployment.

## 12. Firewall logging and monitoring

When a firewall blocks a connection, the operating system may not automatically produce a useful log entry for every packet.

Logging must be configured deliberately.

### 12.1 UFW logging

```
sudo ufw logging on
```

Inspect:

```
sudo journalctl -k -b | grep 'UFW'
```

You might see entries containing:

```
[UFW BLOCK] IN=eth0 SRC=203.0.113.10 DST=10.0.1.20 PROTO=TCP DPT=22
```

This is illustrative output.

Interpretation:

| Field   | Meaning                 |
| ------- | ----------------------- |
| `IN`    | Incoming interface      |
| `SRC`   | Source IP               |
| `DST`   | Destination IP          |
| `PROTO` | Protocol                |
| `DPT`   | Destination port        |
| `SPT`   | Source port, if present |

### 12.2 nftables logging

Example of a rate-limited logging rule within a suitable input chain:

```
limit rate 5/second log prefix "FW-DROP: " drop
```

This is a rule fragment, not a complete standalone ruleset.

Rate limiting is important because unrestricted firewall logging can generate enormous log volumes during scans or attacks.

### 12.3 AWS VPC Flow Logs

VPC Flow Logs can provide metadata about IP traffic to and from supported VPC network interfaces and related scopes.

They can help investigate:

- Unexpected source addresses.
- Unexpected destination ports.
- Traffic acceptance or rejection.
- Network connectivity patterns.

Flow Logs are useful evidence, but they do not always identify the precise firewall rule responsible for a connection failure. They are also not packet payload captures.

### 12.4 What to monitor

A useful firewall monitoring strategy tracks rule changes, unexpected exposure, denied-traffic trends, configuration drift, and connectivity to critical dependencies.

Use infrastructure monitoring and security auditing together.

## 13. Firewall troubleshooting — Root cause analysis

When a connection fails, diagnose the network path systematically.

### Scenario 1 — SSH connection times out

**Symptoms:**

```
ssh: connect to host SERVER_IP port 22: Connection timed out
```

Check from the client:

```
nc -vz -w 5 SERVER_IP 22
```

Check the server through an authorized alternative management path:

```
sudo ss -lntp | grep ':22'
```

Check host filtering:

```
sudo ufw status verbose
```

or:

```
sudo firewall-cmd --list-all
```

Then check security groups, NACLs, routes, and public/private addressing.

**Likely causes:** Denied inbound traffic, missing route, nonresponsive instance, or SSH service availability.

### Scenario 2 — Connection refused

**Symptoms:**

```
Connection refused
```

Check:

```
sudo ss -lntp
```

Confirm the application is listening on the correct port and interface.

A connection can be refused by the remote TCP stack when no service listens, or explicitly rejected by filtering rules.

### Scenario 3 — Port 8000 works locally but not externally

Check:

```
sudo ss -lntp | grep ':8000'
```

If the application listens only on:

```
127.0.0.1:8000
```

it is not directly accessible through the external interface.

This may be intentional and desirable when Nginx acts as a reverse proxy.

Do not immediately change the application to bind on `0.0.0.0` without reviewing the architecture and security consequences.

### Scenario 4 — Docker port accessible despite UFW deny

**Possible cause:** Docker-published-port rules are handled through forwarding and NAT rather than the ordinary UFW INPUT path.

Inspect:

```
docker ps
docker port myapp
sudo nft list ruleset
```

Investigate the active Docker firewall backend and relevant host exposure.

A safer design may bind the published application port to loopback and use a controlled reverse proxy.

### Scenario 5 — Database connection fails

Suppose a Django application cannot connect to PostgreSQL on port 5432.

Diagnose from the application server:

```
nc -vz -w 5 DB_HOST 5432
```

Check:

- DNS resolution.
- Destination route.
- Database security group.
- Host firewall.
- Database listener.
- Database authentication and access policy.

If the TCP connection succeeds but authentication fails, that is not primarily a firewall problem.

### Scenario 6 — DNS stops working after outbound rules change

Inspect:

```
getent hosts example.com
```

```
dig example.com
```

Check whether the configured DNS resolver is reachable over the necessary protocol and port.

DNS frequently uses UDP 53, but TCP 53 is also required in some circumstances.

Cloud environments can have special DNS behavior that differs from normal external traffic filtering.

### Scenario 7 — Firewall changes lock administrators out

Prevention matters more than emergency recovery:

1. Maintain a working management session.
2. Verify an approved out-of-band access method.
3. Back up the existing configuration.
4. Add the needed management allow rule before enabling default-deny.
5. Apply changes through a reviewed process.
6. Verify a new connection from the intended source.
7. Confirm the policy persists after reboot.

Do not rely only on an already-established SSH session. Stateful filtering can preserve an existing connection while blocking new ones.

## 14. Production firewall policy lab

### Lab goal

Secure a disposable Ubuntu web server so that:

- SSH is permitted only from a trusted IP.
- HTTP and HTTPS are allowed.
- Internal application port 8000 is not publicly accessible.
- Unnecessary inbound traffic is blocked.

### Step 1 — Inspect the network

```
ip -br addr
ip route
sudo ss -tulnp
```

### Step 2 — Check existing firewall configuration

```
sudo ufw status verbose
```

### Step 3 — Establish safe management access

Configure an allow rule using your real trusted source IP:

```
sudo ufw allow from YOUR_PUBLIC_IP \
  to any port 22 proto tcp
```

`YOUR_PUBLIC_IP` is a placeholder.

Ensure your remote recovery mechanism is functional before proceeding.

### Step 4 — Allow web traffic

```
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

### Step 5 — Configure default-deny

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

### Step 6 — Inspect the proposed configuration

```
sudo ufw status numbered
```

### Step 7 — Enable in a disposable lab

Only after confirming management access and rollback options:

```
sudo ufw enable
```

### Step 8 — Validate from another client

Test SSH from your approved address:

```
ssh user@SERVER_IP
```

Test HTTPS when a web service is actually configured:

```
curl -I https://YOUR_DOMAIN
```

Test an unapproved port from a separate authorized test host:

```
nc -vz -w 5 SERVER_IP 8000
```

A failed connection does not conclusively prove the firewall caused the failure. Correlate with listening sockets and the actual rules.

### Step 9 — Inspect firewall logs

```
sudo journalctl -k -b | grep 'UFW'
```

### Step 10 — Document the rules

Record the purpose, allowed sources, port, protocol, owner, and validation result of each rule.

This creates an auditable firewall policy rather than an undocumented collection of commands.

## 15. Hands-on Module 20 lab tracker

### Lab 1 — Firewall fundamentals

- Identify TCP, UDP and ICMP traffic
- Explain a network five-tuple
- Compare DROP and REJECT
- Understand INPUT, OUTPUT and FORWARD
- Explain stateful connection tracking

### Lab 2 — UFW on Ubuntu

- Install and inspect UFW
- Configure a safe inbound policy
- Allow SSH from a trusted source
- Allow HTTP and HTTPS
- Verify and document effective rules

### Lab 3 — firewalld

- Install firewalld in a disposable lab
- Identify active zones
- Inspect allowed services
- Add a temporary HTTPS rule
- Test runtime vs permanent configuration

### Lab 4 — nftables

- List the existing ruleset
- Understand tables and chains
- Write an isolated lab ruleset
- Validate configuration using nft -c
- Test stateful filtering safely

### Lab 5 — iptables

- Inspect filter table rules
- Identify active iptables backend
- Explain rule ordering
- Inspect connection-tracking matches
- Compare iptables and nftables

### Lab 6 — AWS VPC firewall

- Inspect an EC2 security group
- Design a least-privilege rule matrix
- Compare security groups and NACLs
- Test approved and blocked ports
- Review VPC Flow Logs concepts

### Lab 7 — Docker and Kubernetes

- Inspect Docker-published ports
- Test localhost-only publishing
- Understand Docker firewall interaction
- Create a test Kubernetes NetworkPolicy
- Verify enforcement in a supported cluster

### Lab 8 — Firewall logging

- Enable logging in a lab
- Generate controlled denied traffic
- Inspect source and destination fields
- Review log rate limiting
- Document a firewall monitoring strategy

### Lab 9 — Production troubleshooting

- Diagnose a simulated SSH timeout
- Investigate a refused TCP connection
- Diagnose an inaccessible application port
- Investigate a blocked database dependency
- Write a firewall incident RCA

### Lab 10 — Production capstone

- Design a three-tier application firewall
- Implement host firewall rules
- Configure AWS security groups
- Verify Docker port exposure
- Document rollback and validation procedures

## 16. Firewall management interview questions

Use these questions to review the preceding chapters.

1. What is a firewall?

2. What is the difference between DROP and REJECT?

3. What is stateful packet filtering?

4. What is Netfilter?

5. What is UFW?

6. What is firewalld?

7. What is a firewalld zone?

8. What is nftables?

9. What is the difference between INPUT and FORWARD?

10. What is connection tracking?

11. Why use default-deny inbound rules?

12. What is the difference between UFW and nftables?

13. What is the difference between AWS security groups and NACLs?

14. Why are ephemeral ports important for NACLs?

15. Why can Docker-published ports bypass UFW?

16. How do you restrict access to a Docker application behind Nginx?

17. What does a Kubernetes NetworkPolicy do?

18. What is the difference between a WAF and a host firewall?

19. How would you troubleshoot an SSH timeout?

20. How should firewall changes be deployed to EC2?

## 17. Essential command reference

| Category                  | Commands                              |
| ------------------------- | ------------------------------------- |
| Interfaces and routes     | `ip addr`, `ip route`, `ip route get` |
| Listening ports           | `ss -tulnp`                           |
| TCP connectivity          | `nc -vz`                              |
| UFW status                | `ufw status verbose`                  |
| UFW allow/deny            | `ufw allow`, `ufw deny`               |
| UFW rules                 | `ufw status numbered`                 |
| firewalld zones           | `firewall-cmd --get-active-zones`     |
| firewalld rules           | `firewall-cmd --list-all`             |
| firewalld persistence     | `firewall-cmd --runtime-to-permanent` |
| nftables                  | `nft list ruleset`                    |
| nftables validation       | `nft -c -f FILE`                      |
| iptables                  | `iptables -L -n -v`, `iptables -S`    |
| Connection tracking       | `conntrack -L`                        |
| Firewall logs             | `journalctl -k`                       |
| Packet inspection         | `tcpdump`                             |
| Docker exposure           | `docker ps`, `docker port`            |
| Kubernetes network policy | `kubectl get networkpolicy`           |
| AWS security groups       | `aws ec2 describe-security-groups`    |

## 18. Final capstone — Production firewall architecture for an AWS application

### Project objective

Secure a three-tier web application using AWS VPC network controls, Linux host firewalls, and appropriate application-level isolation.

**Internet**

Public HTTPS requests

**Public load balancer**

Allow TCP 443 from approved client networks

**Private EC2 application**

Allow application traffic only from the load balancer

**Private database**

Allow TCP 5432 only from authorized application servers

**Separate management access**

Systems Manager, VPN or approved bastion

### Required implementation

1. Design the VPC, public/private subnets, and routing.
2. Configure security groups for the load balancer, application, and database.
3. Implement a reviewed host firewall policy where appropriate.
4. Ensure application and database ports are not publicly exposed.
5. Verify Docker publishing and any container network policies.
6. Implement safe administrative access.
7. Collect relevant firewall and network-flow evidence.
8. Test allowed traffic from legitimate sources.
9. Test denied traffic from unauthorized sources.
10. Automate changes using Terraform and configuration management.
11. Establish a documented rollback and remote-access recovery process.
12. Validate the application remains healthy after applying restrictions.

### Production readiness checklist

At the end of this module, you should be able to:

- Explain Linux packet filtering and connection tracking.
- Configure UFW and firewalld safely.
- Read and validate nftables rules.
- Interpret existing iptables configurations.
- Understand AWS security groups versus NACLs.
- Troubleshoot firewall-related connection failures.
- Protect Docker-published services.
- Design network segmentation for multi-tier applications.
- Monitor firewall changes and denied traffic.
- Apply firewall policies reproducibly without locking yourself out.

**Key engineering principle:** A properly designed firewall does not simply block traffic. It enforces the application's intended communication boundaries while preserving required connectivity, observability, and recovery access.

**Next topic: Linux Production Troubleshooting & Incident Response** — applying the knowledge from all 20 modules to diagnose real server failures, networking outages, application crashes, resource exhaustion, and infrastructure incidents.

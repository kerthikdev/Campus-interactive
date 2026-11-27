export const whyLinuxMarkdown = `# Why Linux: Complete DevOps Foundation → Advanced Technology Mapping

A detailed dependency map covering all major DevOps tools, from beginner to advanced.

## Architectural Structure
- **Left side:** What you must learn in Linux, Networking, Programming, Operating Systems or Infrastructure.
- **Right side:** Which advanced DevOps tool or technology uses that foundation.
- **Connection:** Why the advanced technology needs that foundation.
- **Practical outcome:** What you will be able to build, understand or troubleshoot after learning both.

> [!IMPORTANT]
> **Foundational Principle:** Not every DevOps tool is built on Linux or Networking. For example, Terraform depends heavily on infrastructure concepts, APIs and state management, while GitHub Actions depends on Git, YAML, runners and shell scripting. We include all the foundations without forcing every tool into a Linux-only relationship.

---

## 1. Linux fundamentals → Container technologies
**Foundation:** Linux administration, processes, kernel and operating system internals.

| Linux Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **OS architecture, kernel, user space** | Docker architecture, container runtimes | Containers share the host kernel while user space is partitioned | Understand why Linux containers require a Linux host/VM |
| **Programs vs processes** | Docker container lifecycle | An image is static code; a container is a live process | Inspect containers and understand why processes exit |
| **Parent and child processes** | Container entrypoint, CMD, init processes | Container PID 1 must manage and reap child processes | Prevent orphaned zombie processes using proper init managers |
| **PID, process IDs** | PID namespaces, container process isolation | PID 1 inside container has an unprivileged PID on host | Inspect container processes from the host OS |
| **Threads and multithreading** | Application concurrency, JVM containers | Kernel schedules threads across allocated CPU quotas | Size JVM/Go thread pools to container limits, not host CPUs |
| **Process states (running, sleeping, zombie)** | Container health and process debugging | Stuck containers often sit in uninterruptible disk sleep (D) | Diagnose hung containers without restarting the node |
| **Signals (SIGTERM, SIGKILL, SIGHUP)** | Docker stop, Kubernetes graceful termination | Container engines send SIGTERM with grace period before SIGKILL | Gracefully flush buffers and finish in-flight HTTP requests |
| **Foreground and background processes** | Container execution and daemon processes | Containers exit immediately if process forks to background | Run web servers (Nginx \`daemon off;\`) in foreground |
| **Process monitoring (ps, top, htop)** | Docker stats, Kubernetes resource monitoring | Container tools read standard Linux process accounting | Identify rogue CPU/memory processes in production containers |
| **CPU scheduling (CFS quotas)** | Docker CPU limits, Kubernetes CPU scheduling | CFS quotas throttle processes when CPU bandwidth is exceeded | Prevent CPU throttling on high-throughput microservices |
| **Memory management** | Docker memory limits, Kubernetes OOMKilled | Exceeding cgroup limits triggers the kernel OOM killer | Diagnose exit code 137 and tune memory boundaries |
| **Swap and virtual memory** | Container memory behavior and node pressure | Kubernetes disables swap for deterministic scheduling | Understand anonymous memory vs page cache allocations |
| **OOM killer** | Kubernetes OOMKilled troubleshooting | Kernel terminates highest oom_score process on memory exhaustion | Check /proc/[pid]/oom_score and dmesg to identify killed pods |
| **File descriptors** | Container connection leaks, Nginx troubleshooting | Sockets and files consume descriptors bounded by ulimits | Fix "Too many open files" errors under peak traffic |
| **/proc filesystem** | Process inspection, cAdvisor, node_exporter | Metrics collectors read virtual files in /proc directly | Inspect memory/CPU metrics without third-party agents |
| **/sys filesystem** | Kernel resource information, cgroups | Control group limits are mounted under /sys/fs/cgroup | Read raw cgroup accounting counters directly from disk |
| **System calls** | Container runtime operations, strace | Runtimes use clone, unshare, pivot_root, setns syscalls | Trace failing binaries in minimal scratch/Alpine containers |
| **Kernel modules** | Linux networking and storage drivers | Storage drivers and packet filters rely on loaded modules | Load overlay, br_netfilter modules for cluster runtimes |
| **Mount points** | Docker volumes, Kubernetes volume mounts | Volumes are Linux bind mounts into container mount namespaces | Persist database data outside ephemeral container layers |
| **Filesystem hierarchy (FHS)** | Container image filesystem structure | Container filesystems follow standard Linux directory layout | Structure clean images with config in /etc and apps in /app |
| **Hard links and symbolic links** | Image layers, filesystem management | Image layer differences resolve symlinks across boundaries | Avoid broken symlinks and bloated multi-stage builds |
| **Overlay filesystems** | Docker OverlayFS storage driver | Combines lower read-only layers with upper read-write layer | Understand why heavy write workloads require external volumes |
| **Disk partitions and filesystems** | Docker storage, Kubernetes PersistentVolumes | Formatted block devices (ext4/XFS) mounted by CSI drivers | Troubleshoot volume corruptions and expand cloud PVCs |
| **Users and groups** | Docker USER, container security | Running as root inside container grants root if unmapped | Implement non-root container users (USER 10001) |
| **UID and GID** | Kubernetes SecurityContext, user namespaces | File permissions match numeric IDs, not username strings | Fix volume write permission errors using fsGroup |
| **File permissions (chmod, chown)** | Docker permissions, Kubernetes volume permissions | Mounted storage retains underlying directory permissions | Prevent "Permission denied" errors on freshly attached disks |
| **ACL (Access Control Lists)** | Shared storage access control | POSIX ACLs grant multi-user access to shared directories | Configure fine-grained permissions on shared persistent disks |
| **Linux Capabilities** | Docker capabilities, Kubernetes security contexts | Divides root privileges into granular flags (CAP_NET_BIND) | Drop all capabilities and grant only necessary privileges |
| **Namespaces** | Docker isolation, Kubernetes Pod isolation | Partitions processes, network, mounts, IPC, and UTS | Share network namespaces between containers in one Pod |
| **cgroups v1 and v2** | Docker resource limits, Kubernetes CPU/memory limits | Enforces resource quotas, accounting, and limits on processes | Direct cgroup inspection to verify CPU/memory limits |
| **systemd** | kubelet services, container runtime services | Core container daemons run as systemd background services | Configure service restart policies and cgroup drivers |
| **journald and syslog** | Fluent Bit, Loki, Datadog log collection | Stdout/stderr output is captured by runtime log drivers | Build reliable log shippers that prevent disk space exhaustion |

### Advanced Container Tools
- **Docker:** Understand images, layers, containers, namespaces, cgroups, volumes, networking, Dockerfiles and container lifecycle.
- **Docker Compose:** Understand multi-container applications, service dependencies, networks, volumes, environment variables and health checks.
- **containerd:** Understand container lifecycle, OCI images, snapshots, runtime execution and how Kubernetes manages containers through CRI-compatible runtimes.
- **Podman:** Understand rootless containers, user namespaces, container execution and daemonless architecture.

**Practical outcome:** You should be able to create a container, limit its CPU and memory, isolate its processes, inspect its filesystem, troubleshoot permission errors and debug container crashes.

---

## 2. Linux networking → Container networking and Kubernetes
**Foundation:** Linux networking stack, interfaces, packet flow, routing and communication.

| Networking Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **OSI model** | Kubernetes networking architecture | Layer 3/4 handles Pod IP routing; Layer 7 handles Ingress | Differentiate between TCP connection drops and HTTP 502s |
| **TCP/IP model** | Container communication | Containers exchange standard IP packets across network interfaces | Trace packets across overlay tunnels between nodes |
| **IPv4 addressing** | Docker IP addressing, Pod IPs | Docker assigns bridge subnets; Kubernetes assigns Pod IPs | Plan non-overlapping cluster CIDRs across hybrid clouds |
| **IPv6 addressing** | Dual-stack Kubernetes networking | Assigns both IPv4 and IPv6 addresses to Pods and Services | Eliminate IPv4 exhaustion in massive multi-tenant clusters |
| **Subnetting and CIDR** | Kubernetes Pod CIDR, Service CIDR | Network allocation partitions node, pod, and service spaces | Calculate subnet sizes and prevent overlapping IP blocks |
| **Public and private IP** | AWS VPC, EC2, NAT Gateway | Private IPs route inside VPC; NAT translates outbound traffic | Deploy worker nodes in private subnets with NAT routing |
| **Network interfaces** | Docker interfaces, AWS ENI | AWS VPC CNI attaches ENIs to allocate VPC IPs to pods | Monitor ENI allocation limits per EC2 instance type |
| **MAC addresses** | Linux bridges, Ethernet communication | Virtual bridges switch Layer 2 frames between veth interfaces | Troubleshoot ARP cache issues and virtual MAC collisions |
| **ARP** | Local network troubleshooting | Resolves IP to MAC address on local Ethernet segments | Clear stale ARP caches after container or pod migrations |
| **TCP** | Application communication, HTTP services | Reliable, ordered, byte-stream delivery with congestion control | Diagnose window exhaustion and packet retransmissions |
| **UDP** | DNS, streaming and network services | Lightweight connectionless transport used by CoreDNS and QUIC | Troubleshoot packet drops during DNS query bursts |
| **Three-way handshake** | Connection establishment troubleshooting | SYN, SYN-ACK, ACK required before payload data can flow | Tune SYN backlogs (somaxconn) to handle traffic spikes |
| **TCP states** | TIME_WAIT, CLOSE_WAIT, socket debugging | Unpooled connections leave thousands of sockets in TIME_WAIT | Prevent ephemeral port exhaustion using TCP connection reuse |
| **Ports and sockets** | Docker port mapping, Kubernetes Services | Maps host ports to container sockets (-p 8080:80) | Inspect listening sockets (ss -tlpn) and fix port conflicts |
| **DNS resolution** | CoreDNS, AWS Route 53 | Pods query CoreDNS nameserver with ndots search paths | Fix 5-second DNS lookup delays caused by ndots:5 |
| **DNS records (A, AAAA, CNAME, SRV)** | Route 53 and service discovery | Services create A records; StatefulSets create SRV records | Query cluster DNS using dig +search across namespaces |
| **Routing tables** | Linux routing, AWS route tables | Kernel checks routing table to forward packets to gateways | Configure policy-based routing and diagnose blackholed pod traffic |
| **Default gateway** | Internet Gateway, NAT routing | Target for non-local traffic (0.0.0.0/0) | Verify gateway routes on host machines and cloud subnets |
| **NAT and PAT** | Docker bridge networking, AWS NAT Gateway | SNAT masquerades outbound traffic; DNAT maps inbound ports | Troubleshoot conntrack table saturation on NAT gateways |
| **iptables** | Docker firewall rules, Kubernetes packet filtering | kube-proxy generates iptables chains for service load balancing | Inspect iptables NAT tables to verify service endpoints |
| **nftables** | Modern Linux firewall management | Replaces legacy iptables with high-speed bytecode filtering | Manage atomic firewall rulesets with nft list ruleset |
| **Network namespaces** | Docker and Kubernetes network isolation | Isolates network devices, routes, and socket tables | Use nsenter --net to run tcpdump inside a pod network stack |
| **veth pairs** | Container-to-host communication | Virtual cable connecting container namespace to host bridge | Identify container veth interfaces using ethtool -S |
| **Linux bridges** | Docker bridge networks, CNI networking | Virtual switches (docker0) forwarding frames locally | Inspect bridge forwarding tables with bridge link |
| **Bonding and VLANs** | Advanced cloud and data-center networking | NIC bonding provides redundancy; VLAN tags isolate tenants | Configure high-throughput bare-metal nodes with LACP bonds |
| **HTTP** | Nginx, API Gateway, Ingress | Ingress controllers parse HTTP headers and paths for routing | Troubleshoot 504 Gateway Timeouts and header rewrites |
| **HTTPS** | Secure application communication | Encrypts traffic with asymmetric exchange and symmetric ciphers | Diagnose TLS cipher mismatches and SNI routing failures |
| **TLS and certificates** | cert-manager, service mesh mTLS | Automates certificate issuance, renewal, and validation | Automate ACME HTTP-01 challenges and certificate rotation |
| **Reverse proxies** | Nginx, HAProxy, Envoy | Terminates client connections and forwards to backends | Tune proxy buffer sizes and keep-alive connections |
| **Load balancing** | AWS ALB/NLB, Kubernetes Services | Distributes traffic across healthy backend replicas | Choose L4 NLB for low latency and L7 ALB for path routing |
| **Packet capture** | tcpdump, Wireshark | Captures raw packet traces for deep protocol diagnosis | Capture traffic with tcpdump -nn -s0 -w trace.pcap |
| **Network latency** | Prometheus, Datadog network monitoring | Measures round-trip time between microservices | Optimize cross-AZ microservice latency with topology routing |
| **Connection tracking** | Firewall state, NAT troubleshooting | Kernel tracks states of all active bidirectional flows | Monitor conntrack_count to prevent silent packet drops |

### Advanced Networking Tools
- **Kubernetes networking:** Learn Pod-to-Pod communication, Pod-to-Service communication, Service types, kube-proxy, Ingress, DNS and CNI.
- **CoreDNS:** Understand DNS queries, records, service discovery, forwarding and how Kubernetes resolves service names.
- **Cilium:** Learn eBPF-powered networking, network policies, service load balancing, observability and Kubernetes CNI.
- **Nginx:** Learn reverse proxying, HTTP, TLS termination, load balancing, upstream servers and connection management.
- **HAProxy:** Learn TCP/HTTP load balancing, health checks, connection limits and traffic distribution.

**Practical outcome:** You should be able to troubleshoot why a container cannot communicate with another container, why a Kubernetes Service cannot reach a Pod, why DNS resolution fails and why an application is unreachable.

---

## 3. Linux logs and monitoring → Observability platforms
**Foundation:** System logs, application logs, metrics, process monitoring and tracing fundamentals.

| Log / Metric Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **/var/log structure** | Centralized log management | Standard Linux destination for system and daemon logs | Configure Fluent Bit to scrape application log files |
| **/var/log/syslog** | System log monitoring | Captures operating system, cron, and daemon events | Detect system-level crashes and disk mount failures |
| **/var/log/auth.log** | Security monitoring and audit | Records SSH logins, sudo invocations, and PAM sessions | Detect brute-force SSH attacks and unauthorized escalations |
| **/var/log/kern.log** | Kernel monitoring | Records hardware faults, driver warnings, and OOM events | Correlate application crashes with kernel panic messages |
| **journalctl** | systemd journal analysis | Queries structured binary journal files with rich metadata | Query service logs with journalctl -u service -p err |
| **dmesg** | Kernel events and hardware issues | Reads kernel ring buffer for immediate hardware/memory alerts | Diagnose OOM killer invocations and storage I/O errors |
| **tail, grep, awk, sed** | Log processing and analysis | Foundational utilities for parsing, filtering, and extracting | Parse access logs to calculate p95 response time percentiles |
| **stdout and stderr** | Docker and Kubernetes container logging | Twelve-Factor apps write directly to standard streams | Stream logs to container engines without local disk clutter |
| **Log rotation (logrotate)** | Logrotate, Fluent Bit | Prevents unbounded log growth from filling root filesystems | Configure size/time rotation with gzip compression |
| **Structured JSON logs** | Centralized log platforms (Loki, OpenSearch) | Key-value fields allow automatic indexing and fast querying | Filter logs by request_id, user_id, or duration_ms |
| **Log levels (DEBUG..ERROR)** | Log filtering and alerting | Categorizes severity to suppress noise and trigger alerts | Dynamically switch log levels without service restarts |
| **CPU utilization (usr/sys/iowait)**| Prometheus, node_exporter | Kernel counters scraped and exposed as Prometheus metrics | Distinguish compute bottlenecks from storage I/O waits |
| **Memory utilization** | Prometheus, Datadog infrastructure monitoring | Linux page cache vs anonymous memory allocation | Alert on MemAvailable rather than low "free" memory |
| **Disk usage and I/O** | Node monitoring and disk alerts | Monitors disk queue depth, IOPS saturation, and capacity | Alert before EBS volumes exhaust burst balances |
| **Network statistics** | Network observability | Interface counters track packet drops, errors, and throughput | Detect microburst drops before applications time out |
| **Process metrics (RSS/VSZ)** | Process monitoring agents | Resident Set Size measures true physical memory usage | Identify memory leaks before processes trigger OOM kills |
| **Time-series data** | Prometheus, VictoriaMetrics | Numeric measurements indexed by timestamp and label tags | Design efficient metric names and label cardinality |
| **Metrics labels and dimensions**| PromQL, Datadog tags | Enables grouping and filtering by service, region, and route | Query: rate(http_requests_total{status=~"5.."}[5m]) |
| **HTTP request duration** | Application performance monitoring (APM) | Latency percentiles (p50, p95, p99) track user experience | Build latency histograms to detect slow backend queries |
| **Request & correlation IDs** | Distributed tracing (OpenTelemetry, Jaeger) | Injects unique identifiers to trace requests across services | Trace a single checkout transaction across 6 microservices |
| **Trace context propagation** | OpenTelemetry | W3C headers pass trace ID and span ID across network calls | Propagate trace context over HTTP and gRPC boundaries |
| **Application latency & SLIs** | SLI/SLO dashboards | Measures service performance against error budget targets | Track 99.9% availability targets in real-time dashboards |
| **Health checks** | Kubernetes probes, monitoring alerts | Validates whether a process is running and ready for traffic | Return 503 during warmup to avoid serving broken requests |

### Advanced Observability Tools
- **Prometheus:** Learn metrics collection, exporters, scraping, labels, PromQL, alert rules and time-series monitoring.
- **Grafana:** Learn dashboards, data sources, queries, visualization, alerting and operational dashboards.
- **Datadog:** Learn infrastructure monitoring, agent architecture, metrics, log pipelines, APM, distributed tracing and monitors.
- **New Relic:** Learn APM, application transactions, distributed tracing, error analysis, infrastructure monitoring and NRQL.
- **Loki:** Learn centralized log storage, log labels, LogQL and integration with Grafana.
- **Fluent Bit:** Learn log collection, parsing, filtering, buffering and forwarding logs to centralized systems.
- **OpenTelemetry:** Learn instrumentation, metrics, logs, traces, collectors, exporters and context propagation.
- **Jaeger:** Learn distributed tracing, spans, trace IDs, service dependencies and latency investigation.

> [!TIP]
> **The Golden Distinction:**
> - **Logs** tell you *what* happened.
> - **Metrics** tell you *how much* or *how often* something happened.
> - **Traces** tell you *where time was spent* across services.

---

## 4. Linux kernel → Advanced kernel technologies & eBPF
**Foundation:** Kernel architecture, system calls, networking stack, memory and process execution.

| Kernel Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **Kernel architecture** | eBPF architecture & container runtimes | Kernel manages hardware, memory, and devices for all pods | Understand how kernel updates affect container security |
| **User space vs kernel space** | eBPF programs and kernel instrumentation | eBPF runs sandboxed code inside the kernel safely | Observe system events with zero context-switch overhead |
| **System calls** | strace, runtime debugging, Falco | Every file read, socket bind, and process fork invokes syscalls | Intercept unauthorized syscalls (e.g. execve in a web pod) |
| **Process scheduling** | CPU profiling, perf, Pyroscope | CFS schedules runnable tasks across available CPU cores | Generate flame graphs to pinpoint hot code functions |
| **Kernel events** | eBPF tracing, bpftrace | Dynamic kprobes attach to kernel function execution | Trace disk I/O latency distributions per process |
| **Network stack** | Cilium, eBPF networking | eBPF bypasses netfilter stack for fast socket-layer routing | Accelerate pod-to-pod networking throughput |
| **Packet processing** | XDP (Express Data Path) | Executes eBPF code directly at the network driver level | Drop millions of DDoS packets per second at wire speed |
| **Kernel hooks** | eBPF programs, TC | Intercepts packets at network queuing and traffic control | Implement transparent service load balancing without proxies |
| **BPF maps** | eBPF state and data sharing | Shared memory structures communicate state with user space | Share real-time connection counters with Prometheus |
| **Namespaces & cgroups** | Container security architecture | Enforces process boundaries and resource quotas | Prevent container privilege escalation and resource abuse |
| **Linux Capabilities** | Container security contexts | Divides monolithic root permissions into distinct privileges | Drop CAP_SYS_ADMIN to harden production workloads |
| **seccomp** | Docker and Kubernetes security | Filters and blocks dangerous system calls from containers | Apply default seccomp profiles to block container escapes |
| **LSM (SELinux, AppArmor)** | Mandatory Access Control | Confines applications to explicit files and network ports | Enforce strict security profiles on containerized daemons |
| **Kernel audit events** | Falco, auditd | Linux audit framework logs security-relevant system actions | Alert in real-time when /etc/shadow is read inside a pod |

### Advanced Tools
- **eBPF:** Kernel execution, probes, maps, hooks and packet processing.
- **BCC & bpftrace:** Writing scripts for kernel-level tracing and observability.
- **Cilium & Hubble:** eBPF networking, security, and flow-level observability.
- **Falco:** Runtime security monitoring using system call events.
- **strace & perf:** Inspecting application system calls and profiling CPU performance.

**Practical outcome:** You can investigate why a process is slow, identify unusual system calls, inspect network packet behavior and understand how eBPF observes the kernel.

---

## 5. Linux security → Container and cloud security
**Foundation:** Users, permissions, authentication, kernel security and network access control.

| Security Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **Linux users and groups** | IAM identity concepts & RBAC | Clear user and group boundaries mirror cloud access roles | Model least-privilege IAM policies and Kubernetes RBAC |
| **UID and GID** | Container user isolation | Linux checks numeric IDs; root in container is root on host | Configure runAsNonRoot and user namespaces |
| **File permissions** | Container image security | Insecure file modes allow unauthorized data access | Set 0600 on keys and 0640 on application configs |
| **sudo & privilege escalation**| Privileged container risks | Running with --privileged bypasses all kernel isolation | Block privileged containers with admission controllers |
| **Linux capabilities** | Docker capability management | Fine-grained flags replace all-or-nothing root access | Drop unused capabilities (drop: [ALL]) on container pods |
| **SSH authentication** | Ansible, GitHub and server access | Public-key cryptography replaces vulnerable passwords | Secure servers by disabling password login and root SSH |
| **SSH keys & agent forwarding**| Secure infrastructure automation | Automated deployment tools navigate through bastion hosts | Configure ProxyJump in ~/.ssh/config for jump hosts |
| **Firewall rules** | AWS Security Groups and NACLs | Stateful firewalling permits return traffic automatically | Implement layered defense: Security Groups and NACLs |
| **TLS certificates** | Vault, cert-manager | X.509 certificates authenticate servers and encrypt traffic | Automate TLS certificate rotation to avoid outages |
| **Secret files & env vars** | Kubernetes Secrets, HashiCorp Vault | Storing secrets in plain text risks credential exposure | Inject short-lived dynamic credentials into containers |
| **Audit logs** | Falco, cloud audit trails | Immutable logs record who executed commands and changed files | Comply with SOC 2 and ISO 27001 audit standards |
| **Package management** | Trivy vulnerability scanning | System packages and dependencies must be scanned for CVEs | Block CI pipelines if container images contain CRITICAL CVEs |
| **File integrity** | AIDE, runtime security | Hashing files detects tampering with critical system binaries | Detect modified binaries and unauthorized pod file changes |

### Advanced Security Tools
- **HashiCorp Vault:** Secrets management, authentication, dynamic credentials, secret rotation.
- **Trivy:** Container image, filesystem, dependency and IaC vulnerability scanning.
- **Falco:** Runtime threat detection and suspicious system activity.
- **SELinux & AppArmor:** Policy-based mandatory access control and application confinement.
- **SOPS:** Encrypted configuration and secrets in Git workflows.
- **cert-manager:** TLS certificate provisioning and renewal in Kubernetes.

**Practical outcome:** You can secure Docker containers, restrict application permissions, detect suspicious processes, scan images and manage secrets safely.

---

## 6. Networking & Linux administration → AWS Cloud infrastructure
**Foundation:** Operating systems, networking, storage, security and virtualization.

| Foundation | AWS Technology | Why the AWS Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **IP addressing & Subnets** | VPC CIDR & Subnets | VPC is a virtual network bounded by an IPv4 CIDR block | Architect multi-tier VPCs across Availability Zones |
| **Routing tables** | AWS Route Tables | Directs subnet traffic to local endpoints or gateways | Route private subnet traffic through NAT Gateways |
| **Default gateway** | Internet Gateway (IGW) | Target for 0.0.0.0/0 in public route tables | Enable bidirectional internet access for public subnets |
| **NAT and PAT** | AWS NAT Gateway | Allows private instances to fetch updates securely | Deploy redundant NAT Gateways per Availability Zone |
| **Stateful firewalling** | AWS Security Groups | Virtual stateful firewall operating at the instance/ENI level | Implement security group chaining between tiers |
| **Stateless packet filtering**| Network ACLs (NACLs) | Operates at the subnet boundary with ordered numeric rules | Block malicious IP ranges at the subnet perimeter |
| **DNS resolution** | Amazon Route 53 | Scalable cloud DNS service with health checks | Configure weighted, latency, and failover DNS routing |
| **HTTP/HTTPS balancing** | Application Load Balancer (ALB) | Layer 7 proxy routing by host headers, paths, and cookies | Route /api/* to backend pods and /* to frontend static |
| **TCP/UDP balancing** | Network Load Balancer (NLB) | Layer 4 proxy handling millions of requests with low latency | Load balance gRPC microservices and K8s API servers |
| **TLS certificates** | AWS Certificate Manager (ACM) | Automated provisioning and renewal of SSL certificates | Bind free ACM certificates to load balancers |
| **Network interfaces** | Elastic Network Interface (ENI) | Virtual NIC with private IPs attached to EC2 instances | Attach multiple ENIs for high-density container hosting |
| **Shared filesystems (NFS)** | Amazon EFS | Managed NFS filesystem mounted across thousands of instances | Mount shared data into pods across multiple AZs |
| **Block storage** | Amazon EBS | Raw virtual drives attached over network to EC2 | Tune volume types (gp3/io2) and take EBS snapshots |
| **Object storage** | Amazon S3 | REST-based storage for unstructured files and artifacts | Store container build artifacts and database backups |
| **SSH & Linux administration**| Amazon EC2 | Virtual Linux servers configured through cloud-init | Launch EC2 instances with automated bootstrap scripts |
| **Linux process execution** | Amazon ECS and EKS | Managed container orchestrators on EC2 or Fargate | Run microservices with IAM roles for service accounts |

### Advanced AWS Tools
- **Amazon VPC:** VPC, CIDR, subnet design, route tables, IGW, NAT Gateway, Security Groups and NACLs.
- **Amazon EC2:** Linux administration, instances, AMIs, EBS, security, SSH and instance monitoring.
- **AWS ALB and NLB:** HTTP routing, TCP load balancing, target groups, health checks, TLS and availability.
- **Amazon Route 53:** DNS records, domain resolution, routing policies and health checks.
- **Amazon EKS & ECS:** Managed container orchestration with Fargate and EC2 worker nodes.
- **AWS IAM:** Users, groups, roles, policies, trust relationships, temporary credentials and least privilege.
- **Storage (S3, EBS, EFS):** Object storage, block storage, shared filesystems, snapshots, backup and recovery.

**Practical outcome:** You can design a VPC, launch EC2 instances in private subnets, configure internet access through NAT, expose applications using ALB and troubleshoot connectivity.

---

## 7. Linux + Networking + Containers → Kubernetes
**Foundation:** Combines container runtime, Linux resource management, networking, storage and distributed systems.

| Foundation | Kubernetes Technology | Why Kubernetes Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **Linux processes & namespaces** | Pods and container processes | A Pod is a group of containers sharing network/IPC namespaces | Run sidecars communicating over localhost in the same Pod |
| **cgroups (CPU/memory)** | Resource requests and limits | Requests govern scheduling; limits configure cgroup throttles | Prevent noisy neighbors from causing cluster node pressure |
| **Linux Capabilities & Users** | Kubernetes SecurityContext | Configures runAsUser, fsGroup, and drops Linux capabilities | Harden pods to meet Pod Security Standards (Restricted) |
| **Mount namespaces & storage** | Volumes, PVs, and PVCs | Decouples storage definition (PV) from application claim (PVC) | Dynamically provision cloud block storage with StorageClasses |
| **TCP/IP & IP addressing** | Pod-to-Pod networking | Every Pod receives its own unique IP without NAT translation | Troubleshoot pod-to-pod routing across worker nodes |
| **DNS resolution** | CoreDNS & Service discovery | Creates stable DNS records backed by dynamic pod endpoints | Discover microservice endpoints across namespaces |
| **Linux routing & veth pairs** | Container Network Interface (CNI) | CNI plugins configure veth interfaces and packet tunnels | Configure Calico/Cilium for IPAM and network policies |
| **NAT & packet filtering** | kube-proxy & ClusterIPs | Translates virtual ClusterIPs to pod IPs via iptables/IPVS | Understand why ClusterIPs do not respond to ICMP ping |
| **Process health & exit codes**| Liveness & readiness probes | Kubelet probes HTTP/TCP endpoints to verify health | Eliminate downtime during rolling deployment updates |
| **systemd service management** | Kubelet node supervision | Kubelet runs as a systemd service managing local runtimes | Inspect kubelet logs with journalctl -u kubelet |
| **Linux logs (stdout/stderr)** | kubectl logs & log shippers | Kubelet collects stdout/stderr into /var/log/pods files | Stream logs from multi-container pods with kubectl logs |
| **Distributed systems & Raft** | Control plane (etcd, API server)| etcd uses Raft consensus to store cluster state reliably | Back up etcd snapshots and plan odd-numbered control nodes |
| **Declarative reconciliation** | Controllers & kube-scheduler | Loops continuously to match observed state to desired state | Deploy Deployments and trust controllers to replace dead pods |

### Kubernetes Ecosystem Components
- **Kubernetes core:** Architecture, control plane, API server, scheduler, controllers, kubelet, Pods, Deployments, StatefulSets, DaemonSets and Jobs.
- **kubelet & containerd:** Node agent, container lifecycle, and Container Runtime Interface (CRI).
- **kube-proxy & CoreDNS:** Virtual IP packet routing and DNS-based service discovery.
- **CNI & CSI:** Container Network Interface and Container Storage Interface drivers.
- **Helm & Kustomize:** Kubernetes package management, templating, and manifest customization.
- **Autoscaling:** Metrics Server, HPA (Horizontal Pod Autoscaler), VPA, and Cluster Autoscaler / Karpenter.
- **Traffic Ingress & Mesh:** Gateway API, Ingress controllers, cert-manager, Istio, and Argo Rollouts.

**Practical outcome:** You can deploy an application, expose it, configure resources, debug CrashLoopBackOff, investigate OOMKilled, troubleshoot DNS and network failures, and manage persistent storage.

---

## 8. Git and version control → CI/CD tools & automation
**Foundation:** Version control, source code management, build systems and automation.

| Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **Git fundamentals** | GitHub, GitLab, release history | Cryptographically hashed snapshots enable reproducible builds | Trace which commit introduced a production bug |
| **Branches & Git workflows** | Feature branches, trunk development| Isolates changes before automated integration into main | Minimize merge conflicts with Trunk-Based Development |
| **Merge and rebase** | Clean commit history & PR integration| Rebase keeps history linear; merge preserves PR audit records | Resolve merge conflicts cleanly before submitting PRs |
| **Pull requests & Code review**| Automated CI status checks | Gates code integration on passing tests and peer review | Enforce branch protection requiring green CI builds |
| **Git tags and semver** | Release versioning & image tagging | Semantic tags (v1.2.3) trigger production build pipelines | Tag container images with matching git commit SHAs |
| **Git hooks** | Local validation (pre-commit) | Client-side hooks run linters before code is committed | Catch exposed secrets locally before pushing to remotes |
| **YAML syntax** | CI/CD pipeline definitions | GitHub Actions and GitLab CI files are structured in YAML | Write syntax-valid pipelines with matrix strategies |
| **Shell scripting & exit codes**| CI runner execution | Pipeline steps run shell commands; non-zero exits halt jobs | Use set -euo pipefail to catch failures immediately |
| **Environment variables** | Pipeline configuration & secrets | Injects dynamic parameters and API credentials safely | Prevent secret leakage into public build logs |
| **Build tools (Maven, npm)** | Automated compile and test | Compiles source code, downloads dependencies, runs tests | Cache ~/.npm and ~/.m2 to speed up pipeline execution |
| **Code quality** | SonarQube quality gates | Enforces code coverage and identifies security code smells | Block pull requests that fail quality gate thresholds |
| **Container builds** | Docker build, BuildKit, ECR registries| Packages applications into immutable container images | Use multi-stage builds to produce lean production images |

### Advanced CI/CD Tools
- **GitHub Actions:** Workflows, triggers, jobs, steps, runners, secrets, artifacts, matrices and reusable workflows.
- **Jenkins:** Controller/agent architecture, Jenkinsfiles, pipelines, plugins, credentials and distributed builds.
- **GitLab CI/CD:** .gitlab-ci.yml, stages, jobs, runners, artifacts, caching and deployment environments.
- **SonarQube:** Static code analysis, quality gates, bugs, vulnerabilities and code coverage.
- **JFrog Artifactory:** Artifact repositories, package storage, container registries and promotion pipelines.

**Practical outcome:** Build a complete pipeline where a developer pushes code to GitHub, tests run automatically, a Docker image is built and pushed to ECR, and the application is deployed and verified.

---

## 9. Infrastructure concepts and APIs → Infrastructure as Code (IaC)
**Foundation:** Cloud architecture, resources, APIs, state, configuration and declarative programming.

| Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **Desired vs actual state** | Declarative IaC (Terraform) | You declare the end state; tool computes diffs and applies | Preview changes with terraform plan before applying |
| **Cloud resource APIs** | Terraform resource management | Wraps cloud provider REST APIs into declarative blocks | Provision cloud resources without manual console clicks |
| **Resource dependencies & DAGs**| Terraform dependency graph | Builds a Directed Acyclic Graph to parallelize creation | Understand implicit vs explicit dependencies (depends_on) |
| **State files & IDs** | Terraform state & remote backends | Maps declared resources to real-world cloud IDs | Store state in S3 with DynamoDB locking to prevent conflicts |
| **Variables & expressions** | Reusable Terraform modules | Standardizes VPC, database, and cluster configurations | Write modules to provision identical dev and prod stacks |
| **SSH & remote execution** | Ansible agentless automation | Connects over standard SSH using Python on the remote node | Manage server fleets without installing dedicated agents |
| **Idempotency** | Ansible playbooks & tasks | Executing tasks multiple times produces the exact same state | Run playbooks repeatedly without unintended side effects |
| **Templating (Jinja2)** | Ansible configuration templates | Injects dynamic variables into static configuration files | Generate customized Nginx and systemd unit configs |
| **Drift detection** | IaC drift reconciliation | Detects manual changes made in the web console vs code | Run automated pipelines to detect and reconcile drift |

### Advanced Tools
- **Terraform:** Learn providers, resources, data sources, variables, outputs, modules, state files, backends, locking, workspaces and drift management.
- **Ansible:** Learn inventories, ad-hoc commands, playbooks, modules, roles, handlers, templates, variables and idempotency.
- **HashiCorp Vault:** Learn secret storage, authentication methods, policies, dynamic secrets, leasing, rotation and auditing.

**Practical outcome:** Provision AWS infrastructure using code, manage configuration across multiple servers, detect infrastructure drift and securely manage secrets.

---

## 10. Networking and security → Service mesh and API infrastructure
**Foundation:** HTTP, HTTPS, DNS, TLS, certificates, proxies and load balancing.

| Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **HTTP/1.1 vs HTTP/2 vs HTTP/3**| Modern service communication | HTTP/2 multiplexes streams over single TCP connections | Configure high-throughput gRPC microservice traffic |
| **TLS Handshake & mTLS** | Service mesh security (Istio) | Sidecars encrypt and authenticate all east-west traffic | Enforce zero-trust encryption without code changes |
| **Reverse proxies & sidecars** | Envoy proxy architecture | Sidecars run beside each pod, intercepting all traffic | Inspect Envoy cluster statistics to diagnose connection drops |
| **Traffic routing & splitting** | Canary deployments | Directs 5% of traffic to v2 based on headers or weights | Test new releases in production with real user traffic |
| **Retries & circuit breakers** | Resilient distributed systems | Halts calls to failing downstream services after errors | Prevent cascading outages across microservices |
| **Connection pooling** | High-performance API gateways | Reuses established TCP connections instead of handshakes | Reduce p99 response times and prevent port exhaustion |
| **East-west vs north-south** | Ingress vs Service Mesh | North-south handles ingress; east-west handles internal | Architect unified traffic policies across ingress and mesh |

### Advanced Tools
- **Istio:** Learn service mesh architecture, Envoy proxies, mTLS, traffic management, retries, canary releases and telemetry.
- **Linkerd:** Learn lightweight service mesh, automatic mTLS, service reliability, traffic metrics and observability.
- **Envoy:** Learn proxy architecture, listeners, clusters, endpoints, filters and advanced traffic management.

**Practical outcome:** You should understand how multiple microservices communicate securely, how traffic is distributed and how to debug latency, TLS failures and service-to-service communication problems.

---

## 11. Linux performance and reliability → SRE and production engineering
**Foundation:** CPU, memory, disk I/O, networking, application performance and distributed systems.

| Foundation | Advanced Technology | Why the Advanced Technology Needs It | Practical Outcome |
| :--- | :--- | :--- | :--- |
| **CPU scheduling & run queues** | Performance engineering & profiling | Threads waiting in CPU queues cause latency spikes | Diagnose CPU starvation and size thread pools accurately |
| **Memory management & leaks** | Memory leak detection & profiling | Unreclaimed heap allocations eventually trigger OOM kills | Profile heap dumps to isolate object retention leaks |
| **Disk I/O, IOPS & queues** | Storage performance analysis | Synchronous fsync calls block threads when queue depth peaks| Optimize database writes using asynchronous write buffers |
| **Network latency & drops** | Network performance monitoring | Dropped packets trigger TCP backoff, multiplying RTT | Identify bad network links and MTU black holes |
| **Concurrency & thread contention**| Load testing (k6) & capacity planning| Lock contention limits throughput despite adding CPU cores | Run k6 load tests to discover maximum RPS breaking points |
| **Error rates & availability** | SLIs, SLOs and Error Budgets | Quantitative target for reliability based on user impact | Track error budgets and halt risky releases when breached |
| **Failure modes & fault injection**| Chaos engineering (Chaos Mesh) | Injects latency and terminations to verify self-healing | Prove services fail over automatically during AZ outages |
| **Incident response** | Blameless Post-Incident Reviews | Root cause analysis focuses on systemic failure modes | Write blameless postmortems that prevent repeat outages |

### Advanced Tools
- **k6:** Load testing and performance benchmarking for APIs and websites.
- **Pyroscope:** Continuous CPU and memory profiling across microservices.
- **Chaos Mesh:** Fault-injection platform for Kubernetes clusters.
- **Alertmanager & PagerDuty:** Deduplication, grouping, and on-call escalation routing.

**Practical outcome:** Investigate production incidents, identify performance bottlenecks, plan capacity, define SLOs and improve application reliability.

---

## 12. Complete Master Index: Beginner to Advanced

| Level | Foundation | Technologies to Master | Phase |
| :---: | :--- | :--- | :--- |
| **1** | Linux basics | Ubuntu, Bash, files, users, permissions | Build your foundation |
| **2** | Networking basics | TCP/IP, DNS, HTTP, ports, subnets | Build your foundation |
| **3** | Git and programming | Git, GitHub, Python, YAML, scripting | Build your foundation |
| **4** | Linux internals | Namespaces, cgroups, system calls, signals | Build your foundation |
| **5** | Container fundamentals | Docker, Docker Compose, containerd, Podman | Build and deliver |
| **6** | Cloud infrastructure | AWS EC2, VPC, IAM, S3, EBS, Route 53 | Orchestrate and provision |
| **7** | Infrastructure automation | Terraform, Ansible, HashiCorp Vault | Orchestrate and provision |
| **8** | CI/CD pipelines | GitHub Actions, Jenkins, GitLab CI, SonarQube | Build and deliver |
| **9** | Container orchestration | Kubernetes core, kubelet, Pods, Deployments | Orchestrate and provision |
| **10** | Kubernetes networking | CNI, CoreDNS, Calico, Cilium, Ingress | Orchestrate and provision |
| **11** | GitOps deployment | Argo CD, Flux, Helm, Kustomize | Operate with reliability |
| **12** | Monitoring | Prometheus, Grafana, CloudWatch, node_exporter | Observe, secure and test |
| **13** | Logging | Loki, Fluent Bit, ELK stack, logrotate | Observe, secure and test |
| **14** | Observability & APM | Datadog, New Relic, OpenTelemetry, Jaeger | Observe, secure and test |
| **15** | Cloud-native security | Trivy, Falco, Vault, AppArmor, SELinux | Observe, secure and test |
| **16** | Service mesh | Istio, Linkerd, Envoy proxy, mTLS | Operate with reliability |
| **17** | Advanced Linux & eBPF | eBPF, bpftrace, perf, Cilium Hubble | Operate with reliability |
| **18** | Performance engineering | k6 load testing, Pyroscope profiling, capacity planning | Observe, secure and test |
| **19** | SRE practices | SLI, SLO, SLA, error budgets, blameless PIRs | Operate with reliability |
| **20** | Production engineering | Chaos engineering, disaster recovery, incident management | Operate with reliability |

---

## 13. How to Use This Roadmap

Use these dependency tables as your master syllabus, but study each pairing through practical, multi-layer exercises.

### Sample Learning Unit: Linux cgroups → Docker → Kubernetes

#### Step-by-Step Hands-on Progression:
1. **Linux Layer:** Inspect \`/sys/fs/cgroup/memory\` on an Ubuntu VM. Understand where limits live.
2. **Process Execution:** Run a memory-intensive Python process: \`python3 -c "a = ['x'*1024*1024 for _ in range(500)]"\`.
3. **Linux Enforcement:** Create a cgroup with a 100MB limit using \`cgcreate\` and run the process inside it. Watch the Linux kernel OOM killer terminate it.
4. **Docker Layer:** Run a container with \`docker run --memory="100m" python:3.11 python -c "..."\`. Docker passes the flag directly to the underlying Linux cgroup.
5. **Docker Inspection:** Run \`docker inspect\` and confirm \`OOMKilled: true\` and \`ExitCode: 137\` (128 + 9 SIGKILL).
6. **Kubernetes Layer:** Apply a Pod with \`resources.limits.memory: "100Mi"\`.
7. **Kubernetes Inspection:** Run \`kubectl describe pod\` and observe \`Terminated (Reason: OOMKilled)\`.

#### Expected Result
You understand the exact same underlying operating system concept across all three technology layers.

> [!NOTE]
> **Summary:** The objective is to learn the underlying foundation once, then recognize how modern DevOps tools implement, abstract, or build upon that foundation.
`;

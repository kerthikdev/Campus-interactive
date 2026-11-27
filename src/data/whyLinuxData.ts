export interface TechnologyMappingPair {
  leftFoundation: string;
  rightTechnology: string;
  connection: string;
  practicalOutcome: string;
}

export interface DevOpsTool {
  name: string;
  category: string;
  description: string;
  keyConcepts: string[];
  logoText?: string;
  officialDocUrl?: string;
}

export interface MappingSection {
  id: string;
  sectionNumber: number;
  title: string;
  category: 'containers' | 'networking' | 'observability' | 'kernel' | 'security' | 'cloud' | 'kubernetes' | 'cicd' | 'iac' | 'mesh' | 'sre' | 'index' | 'usage';
  foundationSummary: string;
  mappings: TechnologyMappingPair[];
  tools: DevOpsTool[];
  practicalOutcome: string;
  importantDistinction?: string;
}

export interface MasterLevel {
  level: number;
  foundation: string;
  technologies: string;
  phase: 'foundation' | 'core' | 'infrastructure' | 'operations' | 'reliability';
}

export interface SampleProgressionStep {
  step: number;
  action: string;
  level: 'Linux' | 'Docker' | 'Kubernetes';
  command?: string;
  explanation: string;
}

export const whyLinuxSections: MappingSection[] = [
  {
    id: 'containers',
    sectionNumber: 1,
    title: 'Linux fundamentals → Container technologies',
    category: 'containers',
    foundationSummary: 'Linux administration, processes, kernel and operating system internals.',
    mappings: [
      {
        leftFoundation: 'OS architecture, kernel, user space',
        rightTechnology: 'Docker architecture, container runtimes',
        connection: 'Containers do not run a separate kernel; they share the host Linux kernel while user space is partitioned.',
        practicalOutcome: 'Explain why container images are lightweight and why Linux containers require a Linux host/VM.'
      },
      {
        leftFoundation: 'Programs vs processes',
        rightTechnology: 'Docker container lifecycle',
        connection: 'A container image is a passive program/filesystem, while a container is an active process with restricted visibility.',
        practicalOutcome: 'Inspect running containers and understand what happens when a containerized process exits.'
      },
      {
        leftFoundation: 'Parent and child processes',
        rightTechnology: 'Container entrypoint, CMD, init processes',
        connection: 'The main process in a container runs as PID 1; child processes must be handled without leaving zombie processes.',
        practicalOutcome: 'Configure entrypoints properly, handle PID 1 zombie reaping using tini or dumb-init.'
      },
      {
        leftFoundation: 'PID, process IDs',
        rightTechnology: 'PID namespaces, container process isolation',
        connection: 'A container process has PID 1 inside its namespace, but has a normal elevated PID on the host operating system.',
        practicalOutcome: 'Inspect processes from both host and container perspectives to troubleshoot container crashes.'
      },
      {
        leftFoundation: 'Threads and multithreading',
        rightTechnology: 'Application concurrency, JVM containers',
        connection: 'The kernel schedules threads; containers must configure thread pools according to CPU quotas.',
        practicalOutcome: 'Prevent JVM and Go runtimes from allocating thread pools sized to the whole host CPU count.'
      },
      {
        leftFoundation: 'Process states (running, sleeping, zombie)',
        rightTechnology: 'Container health and process debugging',
        connection: 'Unresponsive containers often have processes stuck in uninterruptible disk sleep (D) or dead zombies (Z).',
        practicalOutcome: 'Diagnose why a container refuses to respond even though its health check process continues to run.'
      },
      {
        leftFoundation: 'Signals (SIGTERM, SIGKILL, SIGHUP)',
        rightTechnology: 'Docker stop, Kubernetes graceful termination',
        connection: 'docker stop sends SIGTERM, waits 10s grace period, then issues SIGKILL if the process fails to exit.',
        practicalOutcome: 'Write applications that trap SIGTERM to finish in-flight HTTP requests and close database connections cleanly.'
      },
      {
        leftFoundation: 'Foreground and background processes',
        rightTechnology: 'Container execution and daemon processes',
        connection: 'Containers exit immediately if their entrypoint process forks into the background (daemon mode).',
        practicalOutcome: 'Configure Nginx (daemon off;) or Apache in the foreground so the container stays alive.'
      },
      {
        leftFoundation: 'Process monitoring (ps, top, htop)',
        rightTechnology: 'Docker stats, Kubernetes resource monitoring',
        connection: 'Container resource monitors read the same Linux kernel process metrics as standard system diagnostic tools.',
        practicalOutcome: 'Identify CPU-hogging threads and runaway container processes using live diagnostics.'
      },
      {
        leftFoundation: 'CPU scheduling',
        rightTechnology: 'Docker CPU limits, Kubernetes CPU scheduling',
        connection: 'The Completely Fair Scheduler (CFS) enforces CPU bandwidth through cgroup quotas and periods.',
        practicalOutcome: 'Configure cpu_quota and cpu_period to prevent CPU throttling on latency-sensitive APIs.'
      },
      {
        leftFoundation: 'Memory management',
        rightTechnology: 'Docker memory limits, Kubernetes OOMKilled',
        connection: 'When a container exceeds its cgroup memory limit, the Linux kernel invokes the Out-of-Memory (OOM) killer.',
        practicalOutcome: 'Diagnose exit code 137 (128 + 9 SIGKILL) and prevent containers crashing due to unbuffered caches.'
      },
      {
        leftFoundation: 'Swap and virtual memory',
        rightTechnology: 'Container memory behavior and node pressure',
        connection: 'Kubernetes nodes historically disable swap so memory limits and eviction pressure are deterministic.',
        practicalOutcome: 'Tune swappiness, understand anonymous vs page-cache memory, and configure node evictions.'
      },
      {
        leftFoundation: 'OOM killer',
        rightTechnology: 'Kubernetes OOMKilled troubleshooting',
        connection: 'Kernel calculates oom_score and terminates the highest scoring process when physical memory is exhausted.',
        practicalOutcome: 'Inspect /proc/[pid]/oom_score and dmesg to identify which container process was killed and why.'
      },
      {
        leftFoundation: 'File descriptors',
        rightTechnology: 'Container connection leaks, Nginx troubleshooting',
        connection: 'Sockets, pipes, and open files consume file descriptors bounded by system ulimits.',
        practicalOutcome: 'Troubleshoot "Too many open files" errors in high-concurrency microservices and reverse proxies.'
      },
      {
        leftFoundation: '/proc filesystem',
        rightTechnology: 'Process inspection, cAdvisor, node_exporter',
        connection: 'Metrics exporters read raw process and memory counters directly from Linux virtual files in /proc.',
        practicalOutcome: 'Inspect /proc/cpuinfo, /proc/meminfo, and /proc/[pid]/status without third-party monitoring agents.'
      },
      {
        leftFoundation: '/sys filesystem',
        rightTechnology: 'Kernel resource information, cgroups',
        connection: 'cgroups v1 and v2 control hierarchies are mounted under /sys/fs/cgroup.',
        practicalOutcome: 'Directly read /sys/fs/cgroup/memory to calculate exact container memory utilization.'
      },
      {
        leftFoundation: 'System calls',
        rightTechnology: 'Container runtime operations, strace',
        connection: 'Container runtimes execute clone, unshare, pivot_root, and setns system calls to construct isolation.',
        practicalOutcome: 'Use strace to intercept system calls and discover why a binary fails inside a minimal Alpine container.'
      },
      {
        leftFoundation: 'Kernel modules',
        rightTechnology: 'Linux networking and storage drivers',
        connection: 'Container storage drivers and packet filters rely on loaded kernel modules (overlay, br_netfilter).',
        practicalOutcome: 'Load required modules using modprobe and configure sysctl net.bridge.bridge-nf-call-iptables.'
      },
      {
        leftFoundation: 'Mount points',
        rightTechnology: 'Docker volumes, Kubernetes volume mounts',
        connection: 'Volumes are directories mounted into a container’s mount namespace using Linux bind mounts.',
        practicalOutcome: 'Persist database state outside ephemeral container layers and set appropriate mount propagation.'
      },
      {
        leftFoundation: 'Filesystem hierarchy (FHS)',
        rightTechnology: 'Container image filesystem structure',
        connection: 'Container root filesystems follow the Linux FHS (/etc, /var, /usr, /bin, /opt).',
        practicalOutcome: 'Build lean, secure container images by keeping configuration in /etc and application code in /app.'
      },
      {
        leftFoundation: 'Hard links and symbolic links',
        rightTechnology: 'Image layers, filesystem management',
        connection: 'Container image layers store filesystem differences, where symlinks point across layer boundaries.',
        practicalOutcome: 'Avoid broken symlinks and duplicate disk consumption across Docker multi-stage builds.'
      },
      {
        leftFoundation: 'Overlay filesystems',
        rightTechnology: 'Docker OverlayFS storage driver',
        connection: 'OverlayFS combines lower read-only image layers with an upper read-write container layer using copy-up.',
        practicalOutcome: 'Understand why heavy disk write workloads inside container layers degrade I/O performance.'
      },
      {
        leftFoundation: 'Disk partitions and filesystems',
        rightTechnology: 'Docker storage, Kubernetes PersistentVolumes',
        connection: 'Containers consume block devices formatted as ext4 or XFS and mounted by CSI drivers.',
        practicalOutcome: 'Troubleshoot filesystem corruptions, resize PVCs, and manage IOPS limits on storage volumes.'
      },
      {
        leftFoundation: 'Users and groups',
        rightTechnology: 'Docker USER, container security',
        connection: 'Running as root inside a container grants root privileges on the host if user namespaces are disabled.',
        practicalOutcome: 'Implement non-root container users (USER 10001) in Dockerfiles to prevent container breakout exploits.'
      },
      {
        leftFoundation: 'UID and GID',
        rightTechnology: 'Kubernetes SecurityContext, user namespaces',
        connection: 'Linux file permissions are checked against the numeric UID/GID of the executing process, not the user name.',
        practicalOutcome: 'Resolve volume permission mismatches using fsGroup and runAsUser in Kubernetes manifests.'
      },
      {
        leftFoundation: 'File permissions (chmod, chown)',
        rightTechnology: 'Docker permissions, Kubernetes volume permissions',
        connection: 'Mounted persistent volumes retain the file permissions of the underlying storage directory.',
        practicalOutcome: 'Prevent "Permission denied" errors when applications write to newly attached cloud disks.'
      },
      {
        leftFoundation: 'ACL (Access Control Lists)',
        rightTechnology: 'Shared storage access control',
        connection: 'Linux POSIX ACLs allow multiple specific users or groups to access shared volume directories.',
        practicalOutcome: 'Configure fine-grained read/write access for collaborative data science and backup containers.'
      },
      {
        leftFoundation: 'Linux Capabilities',
        rightTechnology: 'Docker capabilities, Kubernetes security contexts',
        connection: 'Linux breaks the all-powerful root into distinct capabilities (CAP_NET_ADMIN, CAP_SYS_ADMIN, etc.).',
        practicalOutcome: 'Drop all capabilities and grant only CAP_NET_BIND_SERVICE to run a web server on port 80 as non-root.'
      },
      {
        leftFoundation: 'Namespaces (PID, NET, MNT, IPC, UTS, USER)',
        rightTechnology: 'Docker isolation, Kubernetes Pod isolation',
        connection: 'Namespaces provide the fundamental abstraction of isolated processes, networks, and mount trees.',
        practicalOutcome: 'Share network namespaces between sidecar containers in the same Kubernetes Pod (localhost networking).'
      },
      {
        leftFoundation: 'cgroups v1 and v2',
        rightTechnology: 'Docker resource limits, Kubernetes CPU/memory limits',
        connection: 'Control groups meter, throttle, and enforce maximum CPU, memory, I/O, and PID limits on process groups.',
        practicalOutcome: 'Inspect cgroup controllers directly to verify whether an application is hitting memory or CPU limits.'
      },
      {
        leftFoundation: 'systemd',
        rightTechnology: 'kubelet services, container runtime services',
        connection: 'The kubelet, containerd, and Docker daemons run as systemd system services.',
        practicalOutcome: 'Configure systemd unit restart policies, environment files, and cgroupdriver=systemd alignment.'
      },
      {
        leftFoundation: 'journald and syslog',
        rightTechnology: 'Fluent Bit, Loki, Datadog log collection',
        connection: 'Container logs sent to stdout/stderr are captured by the runtime and logged through journald or JSON files.',
        practicalOutcome: 'Configure high-performance logging pipelines that ship container outputs without exhausting disk space.'
      }
    ],
    tools: [
      {
        name: 'Docker',
        category: 'Container Engine',
        description: 'Understand images, layers, containers, namespaces, cgroups, volumes, networking, Dockerfiles and container lifecycle.',
        keyConcepts: ['Image layers', 'Copy-on-write', 'Docker daemon', 'Multi-stage builds', 'Bridge networking']
      },
      {
        name: 'Docker Compose',
        category: 'Multi-Container Orchestration',
        description: 'Understand multi-container applications, service dependencies, networks, volumes, environment variables and health checks.',
        keyConcepts: ['Service dependencies', 'depends_on', 'Internal DNS', 'Named volumes', 'Health check retries']
      },
      {
        name: 'containerd',
        category: 'Core Container Runtime',
        description: 'Understand container lifecycle, OCI images, snapshots, runtime execution and how Kubernetes manages containers through CRI-compatible runtimes.',
        keyConcepts: ['CRI plugin', 'OCI runtime spec', 'Runc integration', 'Snapshotters', 'Image distribution']
      },
      {
        name: 'Podman',
        category: 'Daemonless Container Engine',
        description: 'Understand rootless containers, user namespaces, container execution and daemonless architecture.',
        keyConcepts: ['Rootless containers', 'Fork/exec architecture', 'Systemd integration', 'K8s pod YAML generation']
      }
    ],
    practicalOutcome: 'You should be able to create a container, limit its CPU and memory, isolate its processes, inspect its filesystem, troubleshoot permission errors, and debug container crashes.'
  },
  {
    id: 'networking',
    sectionNumber: 2,
    title: 'Linux networking → Container networking and Kubernetes',
    category: 'networking',
    foundationSummary: 'Linux networking stack, interfaces, packet flow, routing and communication.',
    mappings: [
      {
        leftFoundation: 'OSI model',
        rightTechnology: 'Kubernetes networking architecture',
        connection: 'Layer 3/4 handles Pod-to-Pod IP routing, while Layer 7 handles HTTP Ingress and Service Mesh routing.',
        practicalOutcome: 'Differentiate between network connection drops at Layer 4 (SYN timeout) vs Layer 7 (502 Bad Gateway).'
      },
      {
        leftFoundation: 'TCP/IP model',
        rightTechnology: 'Container communication',
        connection: 'Every container communicates through standard IP packets and TCP/UDP transport sockets.',
        practicalOutcome: 'Trace packet paths between containers on different hosts across an overlay network.'
      },
      {
        leftFoundation: 'IPv4 addressing',
        rightTechnology: 'Docker IP addressing, Pod IPs',
        connection: 'Docker allocates subnets (e.g., 172.17.0.0/16); Kubernetes assigns a real routable IPv4 to every Pod.',
        practicalOutcome: 'Plan non-overlapping Pod CIDRs and node subnets across hybrid cloud clusters.'
      },
      {
        leftFoundation: 'IPv6 addressing',
        rightTechnology: 'Dual-stack Kubernetes networking',
        connection: 'Kubernetes dual-stack networking assigns both IPv4 and IPv6 addresses to Pods and Services.',
        practicalOutcome: 'Deploy dual-stack clusters to avoid IPv4 exhaustion in large-scale multi-tenant environments.'
      },
      {
        leftFoundation: 'Subnetting and CIDR',
        rightTechnology: 'Kubernetes Pod CIDR, Service CIDR',
        connection: 'Clusters partition network spaces: Node CIDR, Pod CIDR per node (/24), and cluster-wide Service CIDR.',
        practicalOutcome: 'Calculate host counts, prevent CIDR overlaps, and configure node IP allocation masks.'
      },
      {
        leftFoundation: 'Public and private IP',
        rightTechnology: 'AWS VPC, EC2, NAT Gateway',
        connection: 'Private IPs route inside VPCs/clusters; public IPs and NAT Gateways translate outbound internet traffic.',
        practicalOutcome: 'Place Kubernetes worker nodes in private subnets and route external traffic via NAT Gateways.'
      },
      {
        leftFoundation: 'Network interfaces',
        rightTechnology: 'Docker interfaces, AWS ENI',
        connection: 'AWS VPC CNI attaches Elastic Network Interfaces (ENIs) directly to nodes to allocate VPC IPs to Pods.',
        practicalOutcome: 'Monitor interface saturation and troubleshoot ENI allocation limits per EC2 instance type.'
      },
      {
        leftFoundation: 'MAC addresses',
        rightTechnology: 'Linux bridges, Ethernet communication',
        connection: 'Linux virtual bridges switch Layer 2 frames between container veth interfaces using MAC tables.',
        practicalOutcome: 'Diagnose ARP cache issues and virtual MAC address collisions in virtualized networks.'
      },
      {
        leftFoundation: 'ARP (Address Resolution Protocol)',
        rightTechnology: 'Local network troubleshooting',
        connection: 'Resolves IP addresses to MAC addresses on local subnets; gratuitous ARP updates switches on pod migration.',
        practicalOutcome: 'Use arping and ip neigh to troubleshoot stale ARP entries on Linux gateway hosts.'
      },
      {
        leftFoundation: 'TCP',
        rightTechnology: 'Application communication, HTTP services',
        connection: 'Provides reliable, ordered, byte-stream delivery with congestion and flow control.',
        practicalOutcome: 'Diagnose TCP window exhaustion, packet retransmissions, and high latency over WAN connections.'
      },
      {
        leftFoundation: 'UDP',
        rightTechnology: 'DNS, streaming and network services',
        connection: 'Lightweight connectionless protocol used by CoreDNS, Prometheus StatsD, and QUIC/HTTP3.',
        practicalOutcome: 'Troubleshoot UDP packet drops during DNS query spikes under heavy cluster load.'
      },
      {
        leftFoundation: 'Three-way handshake (SYN, SYN-ACK, ACK)',
        rightTechnology: 'Connection establishment troubleshooting',
        connection: 'A TCP connection requires 3 packets before application data can flow; SYN backlog drops new connections.',
        practicalOutcome: 'Tune tcp_max_syn_backlog and somaxconn when services drop connections during traffic bursts.'
      },
      {
        leftFoundation: 'TCP states (TIME_WAIT, CLOSE_WAIT)',
        rightTechnology: 'TIME_WAIT, CLOSE_WAIT, socket debugging',
        connection: 'Improper connection pooling leaves thousands of sockets in TIME_WAIT or leaked in CLOSE_WAIT.',
        practicalOutcome: 'Identify connection pooling bugs and tune net.ipv4.tcp_tw_reuse to prevent port exhaustion.'
      },
      {
        leftFoundation: 'Ports and sockets',
        rightTechnology: 'Docker port mapping, Kubernetes Services',
        connection: 'Docker maps host ports to container ports (e.g. -p 8080:80); Kubernetes Services expose virtual ClusterIP ports.',
        practicalOutcome: 'Verify listening sockets with ss -tlpn and map container ports without conflicts.'
      },
      {
        leftFoundation: 'DNS resolution (/etc/resolv.conf, nsswitch)',
        rightTechnology: 'CoreDNS, AWS Route 53',
        connection: 'Pods inherit /etc/resolv.conf pointing to CoreDNS (nameserver 10.96.0.10) with ndots:5 search paths.',
        practicalOutcome: 'Fix the famous 5-second DNS delay caused by ndots:5 query amplification in Kubernetes clusters.'
      },
      {
        leftFoundation: 'DNS records (A, AAAA, CNAME, SRV)',
        rightTechnology: 'Route 53 and service discovery',
        connection: 'Kubernetes creates headless service A records and SRV records for StatefulSet peer discovery.',
        practicalOutcome: 'Query DNS using dig +search and configure split-horizon DNS between cloud VPCs and clusters.'
      },
      {
        leftFoundation: 'Routing tables',
        rightTechnology: 'Linux routing, AWS route tables',
        connection: 'The Linux kernel inspects the IP route table to forward packets out the appropriate interface or gateway.',
        practicalOutcome: 'Add policy-based routing rules and troubleshoot blackholed pod traffic across worker nodes.'
      },
      {
        leftFoundation: 'Default gateway',
        rightTechnology: 'Internet Gateway, NAT routing',
        connection: 'Packets destined for non-local subnets are forwarded to the default gateway router.',
        practicalOutcome: 'Verify default routes (0.0.0.0/0) on container hosts and cloud VPC subnets.'
      },
      {
        leftFoundation: 'NAT and PAT (SNAT & DNAT)',
        rightTechnology: 'Docker bridge networking, AWS NAT Gateway',
        connection: 'SNAT masquerades container outbound traffic; DNAT forwards external traffic to internal container ports.',
        practicalOutcome: 'Troubleshoot port forwarding and conntrack table exhaustion on busy NAT gateways.'
      },
      {
        leftFoundation: 'iptables',
        rightTechnology: 'Docker firewall rules, Kubernetes packet filtering',
        connection: 'kube-proxy traditionally generates iptables chains (KUBE-SERVICES, KUBE-NODEPORTS) for load balancing.',
        practicalOutcome: 'Inspect iptables -t nat -L -n -v to trace why traffic is not reaching a Kubernetes service endpoint.'
      },
      {
        leftFoundation: 'nftables',
        rightTechnology: 'Modern Linux firewall management',
        connection: 'Modern Linux distributions and Kubernetes runtimes replace legacy iptables with nftables bytecode.',
        practicalOutcome: 'Manage atomic firewall updates and monitor packet drop counters with nft list ruleset.'
      },
      {
        leftFoundation: 'Network namespaces',
        rightTechnology: 'Docker and Kubernetes network isolation',
        connection: 'Each container or Pod receives its own network stack with private interfaces, routes, and socket tables.',
        practicalOutcome: 'Enter a container network namespace using nsenter --net to run tcpdump on a scratch container.'
      },
      {
        leftFoundation: 'veth pairs',
        rightTechnology: 'Container-to-host communication',
        connection: 'A virtual ethernet (veth) cable connects the container network namespace to the host network bridge.',
        practicalOutcome: 'Identify the host-side veth interface corresponding to a container using ethtool -S.'
      },
      {
        leftFoundation: 'Linux bridges',
        rightTechnology: 'Docker bridge networks, CNI networking',
        connection: 'Linux bridge devices (docker0, cbr0) forward frames between multiple local container interfaces.',
        practicalOutcome: 'Inspect bridge forwarding tables with bridge link and brctl show to diagnose local connectivity drops.'
      },
      {
        leftFoundation: 'Bonding and VLANs',
        rightTechnology: 'Advanced cloud and data-center networking',
        connection: 'NIC bonding provides link redundancy; 802.1Q VLAN tagging segregates physical multi-tenant traffic.',
        practicalOutcome: 'Configure high-throughput Kubernetes bare-metal nodes with active-backup or LACP NIC bonds.'
      },
      {
        leftFoundation: 'HTTP (Methods, Headers, Status Codes)',
        rightTechnology: 'Nginx, API Gateway, Ingress',
        connection: 'Ingress controllers parse HTTP request Host and Path headers to route traffic to backend Services.',
        practicalOutcome: 'Debug HTTP 504 Gateway Timeouts, 502 Bad Gateways, and configure custom header rewrites.'
      },
      {
        leftFoundation: 'HTTPS & TLS Handshake',
        rightTechnology: 'Secure application communication',
        connection: 'Secures communication with asymmetric public-key exchange followed by high-speed symmetric AES encryption.',
        practicalOutcome: 'Diagnose TLS cipher mismatches, SNI routing failures, and SSL certificate expiration issues.'
      },
      {
        leftFoundation: 'TLS and certificates',
        rightTechnology: 'cert-manager, service mesh mTLS',
        connection: 'Automates certificate issuance, renewal, and validation across Kubernetes Ingress endpoints.',
        practicalOutcome: 'Configure Let’s Encrypt ACME challenges, inspect X.509 SANs, and automate zero-downtime certificate rotation.'
      },
      {
        leftFoundation: 'Reverse proxies',
        rightTechnology: 'Nginx, HAProxy, Envoy',
        connection: 'Terminates client connections, provides caching, and forwards requests to internal worker backends.',
        practicalOutcome: 'Tune buffer sizes, proxy timeouts, client_max_body_size, and keep-alive connections.'
      },
      {
        leftFoundation: 'Load balancing (L4 vs L7)',
        rightTechnology: 'AWS ALB/NLB, Kubernetes Services',
        connection: 'Layer 4 balances raw TCP/UDP streams; Layer 7 inspects HTTP paths, cookies, and HTTP/2 multiplexing.',
        practicalOutcome: 'Choose NLB for ultra-low latency gRPC/TCP and ALB for complex microservice path routing.'
      },
      {
        leftFoundation: 'Packet capture (pcap)',
        rightTechnology: 'tcpdump, Wireshark',
        connection: 'Captures raw packet traces directly from Linux interfaces for deep protocol and network debugging.',
        practicalOutcome: 'Capture container traffic with tcpdump -i eth0 -nn -s0 -w trace.pcap to identify dropped TCP resets.'
      },
      {
        leftFoundation: 'Network latency & RTT',
        rightTechnology: 'Prometheus, Datadog network monitoring',
        connection: 'Measures round-trip time between services to detect cross-zone and cross-region network bottlenecks.',
        practicalOutcome: 'Detect cross-AZ latency spikes and optimize microservice placement using topology-aware routing.'
      },
      {
        leftFoundation: 'Connection tracking (conntrack)',
        rightTechnology: 'Firewall state, NAT troubleshooting',
        connection: 'The Linux kernel tracks the state of every bidirectional flow; full tables cause silent packet drops.',
        practicalOutcome: 'Monitor conntrack_count, enlarge nf_conntrack_max, and fix DNS timeouts caused by conntrack race conditions.'
      }
    ],
    tools: [
      {
        name: 'Kubernetes networking',
        category: 'Cluster Networking Architecture',
        description: 'Learn Pod-to-Pod communication, Pod-to-Service communication, Service types, kube-proxy, Ingress, DNS and CNI.',
        keyConcepts: ['Every Pod gets an IP', 'ClusterIP virtual IPs', 'kube-proxy NAT', 'Ingress controllers', 'NetworkPolicies']
      },
      {
        name: 'CoreDNS',
        category: 'Cluster DNS & Discovery',
        description: 'Understand DNS queries, records, service discovery, forwarding and how Kubernetes resolves service names.',
        keyConcepts: ['Plugin chains', 'Service discovery', 'Upstream forwarding', 'Cache tuning', 'Corefile configuration']
      },
      {
        name: 'Cilium',
        category: 'eBPF-Powered Networking & CNI',
        description: 'Learn eBPF-powered networking, network policies, service load balancing, observability and Kubernetes CNI.',
        keyConcepts: ['eBPF data plane', 'Kube-proxy replacement', 'Hubble flow visibility', 'L7 NetworkPolicies', 'BGP routing']
      },
      {
        name: 'Nginx',
        category: 'Reverse Proxy & Ingress',
        description: 'Learn reverse proxying, HTTP, TLS termination, load balancing, upstream servers and connection management.',
        keyConcepts: ['Upstream blocks', 'FastCGI/uWSGI', 'Keepalive pooling', 'SSL session caching', 'Path rewrites']
      },
      {
        name: 'HAProxy',
        category: 'High Performance Load Balancer',
        description: 'Learn TCP/HTTP load balancing, health checks, connection limits and traffic distribution.',
        keyConcepts: ['Frontend/backend separation', 'Health check intervals', 'Stats socket', 'Stick tables', 'Rate limiting']
      }
    ],
    practicalOutcome: 'You should be able to troubleshoot why a container cannot communicate with another container, why a Kubernetes Service cannot reach a Pod, why DNS resolution fails and why an application is unreachable.'
  },
  {
    id: 'observability',
    sectionNumber: 3,
    title: 'Linux logs and monitoring → Observability platforms',
    category: 'observability',
    foundationSummary: 'System logs, application logs, metrics, process monitoring and tracing fundamentals.',
    mappings: [
      {
        leftFoundation: '/var/log structure',
        rightTechnology: 'Centralized log management',
        connection: 'Default Linux destination for daemon logs, system logs, and application standard output directories.',
        practicalOutcome: 'Map log shippers (Fluent Bit, Filebeat) to scrape matching log files without missing rotated files.'
      },
      {
        leftFoundation: '/var/log/syslog & messages',
        rightTechnology: 'System log monitoring',
        connection: 'Captures general operating system, kernel, and background cron/daemon events.',
        practicalOutcome: 'Detect hardware faults, disk mount failures, and system-level crashes.'
      },
      {
        leftFoundation: '/var/log/auth.log & secure',
        rightTechnology: 'Security monitoring and audit',
        connection: 'Records successful and failed SSH authentications, sudo invocations, and PAM sessions.',
        practicalOutcome: 'Build security detection rules for SSH brute-force attacks and privilege escalation attempts.'
      },
      {
        leftFoundation: 'journalctl',
        rightTechnology: 'systemd journal collection',
        connection: 'Queries indexed binary journal files with metadata fields (_SYSTEMD_UNIT, _PID, PRIORITY).',
        practicalOutcome: 'Isolate crash reasons using journalctl -u service --since "15m ago" -p err.'
      },
      {
        leftFoundation: 'dmesg',
        rightTechnology: 'Kernel log monitoring',
        connection: 'Reads the kernel ring buffer to report hardware, memory, disk I/O, and driver panics.',
        practicalOutcome: 'Diagnose Out-Of-Memory (OOM) kills and storage disk degradation events.'
      },
      {
        leftFoundation: 'tail, grep, awk, sed',
        rightTechnology: 'Log processing and analysis',
        connection: 'Command-line text utilities serve as the conceptual foundation for log pipelines and filters.',
        practicalOutcome: 'Extract HTTP response time percentiles and count 5xx error codes directly from access logs.'
      },
      {
        leftFoundation: 'stdout and stderr',
        rightTechnology: 'Container log collection',
        connection: 'The Twelve-Factor App methodology mandates writing logs directly to stdout/stderr for container runtimes.',
        practicalOutcome: 'Ensure applications do not write logs to local container filesystems where they are lost on restart.'
      },
      {
        leftFoundation: 'Log rotation (logrotate)',
        rightTechnology: 'Production log retention & Fluent Bit',
        connection: 'Rotates, compresses, and vacuums log files so servers never run out of disk space.',
        practicalOutcome: 'Configure copytruncate vs signal-based rotation to prevent file descriptor leaks and data loss.'
      },
      {
        leftFoundation: 'Structured JSON logs',
        rightTechnology: 'Centralized log platforms (Loki, Elasticsearch)',
        connection: 'JSON logs allow centralized systems to index key-value fields (user_id, status, duration_ms) automatically.',
        practicalOutcome: 'Query logs by specific request ID or tenant without complex regular expressions.'
      },
      {
        leftFoundation: 'Log levels (DEBUG, INFO, WARN, ERROR)',
        rightTechnology: 'Log filtering and alerting',
        connection: 'Severity tagging allows log shippers to drop debug noise in production and trigger alerts on ERROR.',
        practicalOutcome: 'Configure dynamic log level switching to debug production issues without restarting services.'
      },
      {
        leftFoundation: 'CPU utilization (user, system, iowait)',
        rightTechnology: 'Prometheus, node_exporter',
        connection: 'Kernel CPU counters (idle, user, system, iowait) are scraped by node_exporter and converted to gauges.',
        practicalOutcome: 'Differentiate between CPU compute bottlenecks (high user%) and storage disk bottlenecks (high iowait%).'
      },
      {
        leftFoundation: 'Memory utilization (used, free, buffers/cache)',
        rightTechnology: 'Prometheus, Datadog infrastructure monitoring',
        connection: 'Linux aggressively uses unused RAM for file page cache; "free" RAM is rarely a problem.',
        practicalOutcome: 'Calculate actual available memory (MemAvailable) rather than alarming on low free memory.'
      },
      {
        leftFoundation: 'Disk usage and I/O (IOPS, latency)',
        rightTechnology: 'Node monitoring and disk alerts',
        connection: 'High disk queue depth and I/O wait times indicate storage volume saturation.',
        practicalOutcome: 'Alert before storage fills to 100% and identify slow EBS burst balance exhaustion.'
      },
      {
        leftFoundation: 'Network statistics (rx/tx, drops, errors)',
        rightTechnology: 'Network observability',
        connection: 'Interface packet counters reveal buffer overruns, transmission collisions, and MTU mismatches.',
        practicalOutcome: 'Detect microburst packet drops on cloud instances before applications report timeouts.'
      },
      {
        leftFoundation: 'Process metrics (RSS, VSZ, threads)',
        rightTechnology: 'Process monitoring agents',
        connection: 'Resident Set Size (RSS) reflects actual physical RAM consumed by a process.',
        practicalOutcome: 'Detect memory leaks in long-running services before they trigger kernel OOM kills.'
      },
      {
        leftFoundation: 'Time-series data',
        rightTechnology: 'Prometheus, VictoriaMetrics',
        connection: 'A sequence of numeric measurements indexed by timestamp and key-value label dimensions.',
        practicalOutcome: 'Design high-cardinality metric names that scale efficiently in Prometheus TSDB.'
      },
      {
        leftFoundation: 'Metrics labels and dimensions',
        rightTechnology: 'PromQL, Datadog tags',
        connection: 'Labels allow aggregating metrics by region, environment, service, or HTTP endpoint.',
        practicalOutcome: 'Write PromQL queries: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]).'
      },
      {
        leftFoundation: 'HTTP request duration',
        rightTechnology: 'Application performance monitoring (APM)',
        connection: 'Tracking latency distributions across p50, p95, and p99 percentiles reveals user-facing degradation.',
        practicalOutcome: 'Build latency histograms to measure SLA compliance across diverse API routes.'
      },
      {
        leftFoundation: 'Request IDs and correlation IDs',
        rightTechnology: 'Distributed tracing (OpenTelemetry, Jaeger)',
        connection: 'Injecting an X-Request-ID header allows tracking an API call across five downstream microservices.',
        practicalOutcome: 'Locate every log message and database query produced by a single failed user checkout.'
      },
      {
        leftFoundation: 'Trace context propagation (W3C TraceContext)',
        rightTechnology: 'OpenTelemetry',
        connection: 'Standardized traceparent headers pass trace ID and parent span ID across HTTP and gRPC network boundaries.',
        practicalOutcome: 'Instrument microservices to generate continuous distributed trace spans without code rewrites.'
      },
      {
        leftFoundation: 'Application latency and error rates',
        rightTechnology: 'SLI/SLO dashboards',
        connection: 'The Google SRE Golden Signals (Latency, Traffic, Errors, Saturation) form the basis for error budgets.',
        practicalOutcome: 'Establish an SLO of 99.9% successful requests under 200ms and track remaining error budget.'
      },
      {
        leftFoundation: 'Health checks (liveness vs readiness)',
        rightTechnology: 'Kubernetes probes, monitoring alerts',
        connection: 'Endpoints (/healthz) report whether a process is running (liveness) and ready to receive traffic (readiness).',
        practicalOutcome: 'Prevent cascading outages by returning 503 during warmup or database reconnection.'
      }
    ],
    tools: [
      {
        name: 'Prometheus',
        category: 'Metrics & Alerting Engine',
        description: 'Learn metrics collection, exporters, scraping, labels, PromQL, alert rules and time-series monitoring.',
        keyConcepts: ['Pull-based scraping', 'TSDB storage', 'PromQL queries', 'Recording rules', 'Alertmanager integration']
      },
      {
        name: 'Grafana',
        category: 'Visualization & Dashboards',
        description: 'Learn dashboards, data sources, queries, visualization, alerting and operational dashboards.',
        keyConcepts: ['Data source plugins', 'Variable templating', 'Panel visualizations', 'Unified alerting', 'Dashboard sharing']
      },
      {
        name: 'Datadog',
        category: 'Full-Stack Observability SaaS',
        description: 'Learn infrastructure monitoring, agent architecture, metrics, log pipelines, APM, distributed tracing and monitors.',
        keyConcepts: ['Host agent', 'Auto-discovery', 'APM tracing', 'Log pipelines', 'Synthetic monitors']
      },
      {
        name: 'New Relic',
        category: 'APM & Telemetry Platform',
        description: 'Learn APM, application transactions, distributed tracing, error analysis, infrastructure monitoring and NRQL.',
        keyConcepts: ['Language agents', 'Transaction traces', 'NRQL queries', 'Service maps', 'Vulnerability management']
      },
      {
        name: 'Loki',
        category: 'Label-Based Log Aggregation',
        description: 'Learn centralized log storage, log labels, LogQL and integration with Grafana.',
        keyConcepts: ['Index metadata only', 'LogQL queries', 'Chunks in object storage', 'Promtail / Fluent Bit ingestion']
      },
      {
        name: 'Fluent Bit',
        category: 'Lightweight Telemetry Shipper',
        description: 'Learn log collection, parsing, filtering, buffering and forwarding logs to centralized systems.',
        keyConcepts: ['Input plugins', 'Parser regex/JSON', 'Filter enrichments', 'Buffer disk/memory', 'Output routing']
      },
      {
        name: 'OpenTelemetry',
        category: 'Vendor-Neutral Instrumentation',
        description: 'Learn instrumentation, metrics, logs, traces, collectors, exporters and context propagation.',
        keyConcepts: ['OTel Collector', 'SDK instrumentation', 'OTLP protocol', 'Batch processors', 'Context propagation']
      },
      {
        name: 'Jaeger',
        category: 'Distributed Tracing System',
        description: 'Learn distributed tracing, spans, trace IDs, service dependencies and latency investigation.',
        keyConcepts: ['Spans and traces', 'Jaeger UI', 'Trace sampling', 'Service dependency graphs', 'DAG visualizations']
      }
    ],
    practicalOutcome: 'You should be able to find a failed application request, identify the relevant logs, measure resource consumption, follow a request across microservices and create an actionable alert.',
    importantDistinction: 'Logs tell you what happened. Metrics tell you how much or how often something happened. Traces tell you where time was spent across services.'
  },
  {
    id: 'kernel',
    sectionNumber: 4,
    title: 'Linux kernel and networking → Advanced kernel technologies & eBPF',
    category: 'kernel',
    foundationSummary: 'Kernel architecture, system calls, packet processing and Linux security mechanisms.',
    mappings: [
      {
        leftFoundation: 'Linux kernel architecture',
        rightTechnology: 'Container runtime architecture & eBPF',
        connection: 'The monolithic Linux kernel controls hardware, memory, scheduling, and device drivers for all containers.',
        practicalOutcome: 'Understand how host kernel upgrades affect container runtime capabilities and security.'
      },
      {
        leftFoundation: 'User space vs kernel space',
        rightTechnology: 'Kernel instrumentation, eBPF programs',
        connection: 'eBPF allows user-defined programs to run safely inside the kernel without changing kernel source or loading modules.',
        practicalOutcome: 'Write eBPF probes that observe system activity with microsecond latency and zero context-switch overhead.'
      },
      {
        leftFoundation: 'System calls (syscalls)',
        rightTechnology: 'strace, runtime debugging, Falco',
        connection: 'Every time an application reads a file, binds a socket, or forks a process, it issues a system call to the kernel.',
        practicalOutcome: 'Detect abnormal system calls (such as a web server invoking execve /bin/sh) using runtime security agents.'
      },
      {
        leftFoundation: 'Kernel networking stack',
        rightTechnology: 'Cilium, eBPF networking',
        connection: 'Traditional networking traverses netfilter and routing layers; eBPF bypasses stack overhead directly at socket layers.',
        practicalOutcome: 'Achieve massive networking speedups and lower latency using eBPF host-routing in Kubernetes.'
      },
      {
        leftFoundation: 'Network packet flow (ingress / egress)',
        rightTechnology: 'eBPF packet inspection & filtering',
        connection: 'Packets arrive at the NIC ring buffer, trigger interrupts, pass through drivers, and are processed by socket buffers.',
        practicalOutcome: 'Inspect packet processing latency and diagnose dropped packets before they reach iptables.'
      },
      {
        leftFoundation: 'Netfilter architecture',
        rightTechnology: 'iptables, nftables',
        connection: 'Hooks in the kernel (PREROUTING, INPUT, FORWARD, OUTPUT, POSTROUTING) intercept packets for NAT and firewalling.',
        practicalOutcome: 'Understand how Kubernetes services perform destination IP translation on service requests.'
      },
      {
        leftFoundation: 'Kernel hooks (kprobes, tracepoints)',
        rightTechnology: 'eBPF programs, bpftrace',
        connection: 'Attaches dynamic or static instrumentation points to observe function arguments and return codes.',
        practicalOutcome: 'Trace disk I/O latency distributions per process with bpftrace scripts in production.'
      },
      {
        leftFoundation: 'XDP (Express Data Path)',
        rightTechnology: 'High-performance packet processing & DDoS mitigation',
        connection: 'Executes eBPF code directly at the network driver level before socket buffer (sk_buff) allocation.',
        practicalOutcome: 'Drop millions of malicious DDoS packets per second at line rate with near-zero CPU usage.'
      },
      {
        leftFoundation: 'Traffic Control (TC)',
        rightTechnology: 'eBPF traffic shaping & load balancing',
        connection: 'Kernel subsystem for packet queuing, rate limiting, prioritization, and ingress/egress filtering.',
        practicalOutcome: 'Implement transparent service load balancing and bandwidth shaping without sidecar proxies.'
      },
      {
        leftFoundation: 'BPF maps',
        rightTechnology: 'eBPF state and data sharing',
        connection: 'Shared memory data structures (hash tables, arrays, ring buffers) that communicate state between kernel and user space.',
        practicalOutcome: 'Share real-time connection counters and security metrics from kernel space to user-space Prometheus collectors.'
      },
      {
        leftFoundation: 'Process scheduling & run queues',
        rightTechnology: 'CPU profiling, perf, Pyroscope',
        connection: 'Kernel schedules runnable tasks onto hardware CPU cores using CFS and priority queues.',
        practicalOutcome: 'Generate flame graphs using perf and Pyroscope to pinpoint hot CPU code paths in production.'
      },
      {
        leftFoundation: 'Kernel events & audit framework',
        rightTechnology: 'Falco runtime detection, auditd',
        connection: 'Linux audit daemon and kernel tracepoints emit structured security events for unauthorized file modifications.',
        practicalOutcome: 'Create Falco rules that alert when someone modifies /etc/shadow or runs a shell inside a production pod.'
      },
      {
        leftFoundation: 'seccomp (Secure Computing Mode)',
        rightTechnology: 'System call filtering in Docker & K8s',
        connection: 'Restricts the system calls a container process can make (e.g. blocking unshare or ptrace).',
        practicalOutcome: 'Apply default seccomp profiles to reduce container attack surface against kernel zero-day exploits.'
      },
      {
        leftFoundation: 'LSM (Linux Security Modules)',
        rightTechnology: 'AppArmor and SELinux',
        connection: 'Hooks throughout the kernel enforce Mandatory Access Control (MAC) independent of discretionary file permissions.',
        practicalOutcome: 'Confine containerized processes to explicit file paths, network ports, and capabilities.'
      }
    ],
    tools: [
      {
        name: 'eBPF',
        category: 'Kernel Programmability Engine',
        description: 'Learn BPF programs, maps, hooks, XDP, TC, tracing, kernel instrumentation and performance monitoring.',
        keyConcepts: ['eBPF verifier', 'JIT compiler', 'Kernel hooks', 'BPF maps', 'XDP fast path']
      },
      {
        name: 'Cilium & Hubble',
        category: 'eBPF CNI & Observability',
        description: 'Learn eBPF networking, Kubernetes CNI, network policies, service visibility and flow observability.',
        keyConcepts: ['Direct server return (DSR)', 'eBPF service maps', 'L7 network policies', 'Hubble UI', 'Flow metrics']
      },
      {
        name: 'Falco',
        category: 'Cloud-Native Runtime Security',
        description: 'Learn runtime security, system call monitoring, suspicious process detection and security rules.',
        keyConcepts: ['Syscall event engine', 'Rule syntax', 'Suspicious activity alerts', 'Container enrichment', 'gRPC outputs']
      },
      {
        name: 'AppArmor & SELinux',
        category: 'Mandatory Access Control',
        description: 'Learn access-control policies, application confinement and host/container security.',
        keyConcepts: ['Enforcing vs permissive', 'Type enforcement', 'Security contexts', 'Profile definitions', 'Audit logs']
      },
      {
        name: 'strace & perf',
        category: 'Low-Level Diagnostics',
        description: 'Inspect application system calls and profile CPU performance counters.',
        keyConcepts: ['System call tracing', 'CPU flame graphs', 'Hardware cache misses', 'Sampling intervals', 'Call graphs']
      }
    ],
    practicalOutcome: 'Understand what happens inside the Linux kernel when containers run, how packets travel and how to investigate suspicious processes and kernel-level performance problems.'
  },
  {
    id: 'security',
    sectionNumber: 5,
    title: 'Linux security → Container and cloud security',
    category: 'security',
    foundationSummary: 'Users, permissions, authentication, kernel security and network access control.',
    mappings: [
      {
        leftFoundation: 'Linux users and groups',
        rightTechnology: 'IAM identity concepts & role-based access',
        connection: 'The concept of distinct user identities, group memberships, and least-privilege access parallels cloud IAM.',
        practicalOutcome: 'Model cloud IAM roles and Kubernetes RBAC based on clear principle-of-least-privilege boundaries.'
      },
      {
        leftFoundation: 'UID and GID',
        rightTechnology: 'Container user isolation',
        connection: 'Linux processes execute under a numeric UID; containers running as UID 0 have root privileges unless remapped.',
        practicalOutcome: 'Configure user namespaces and runAsNonRoot in production Kubernetes Pods.'
      },
      {
        leftFoundation: 'File permissions (rwx, octal mode)',
        rightTechnology: 'Container image security',
        connection: 'Executable permissions on configuration files or sensitive keys allow unauthorized inspection or tampering.',
        practicalOutcome: 'Set 0600 on private keys and 0640 on application configuration files in CI/CD pipelines.'
      },
      {
        leftFoundation: 'sudo and privilege escalation',
        rightTechnology: 'Privileged container risks',
        connection: 'Running a container with --privileged or granting CAP_SYS_ADMIN completely bypasses isolation.',
        practicalOutcome: 'Block privileged containers in Kubernetes using Admission Controllers (OPA Gatekeeper, Kyverno).'
      },
      {
        leftFoundation: 'Linux capabilities (cap_net_admin, cap_sys_admin)',
        rightTechnology: 'Docker capability management',
        connection: 'Containers should drop all default capabilities and add back only strictly necessary flags.',
        practicalOutcome: 'Audit container deployments to ensure no unnecessary capabilities are granted.'
      },
      {
        leftFoundation: 'SSH authentication (Key pairs, authorized_keys)',
        rightTechnology: 'Ansible, GitHub and server access',
        connection: 'Public-key cryptography replaces passwords with 4096-bit RSA or Ed25519 key pairs.',
        practicalOutcome: 'Secure SSH servers by disabling password authentication and root login (PermitRootLogin no).'
      },
      {
        leftFoundation: 'SSH keys and agent forwarding',
        rightTechnology: 'Secure infrastructure automation',
        connection: 'Ansible and automated deployment scripts use SSH agent forwarding to reach private servers via bastions.',
        practicalOutcome: 'Configure ~/.ssh/config with ProxyJump for secure jump-host navigation.'
      },
      {
        leftFoundation: 'Firewall rules (iptables, ufw)',
        rightTechnology: 'AWS Security Groups and NACLs',
        connection: 'Stateful firewalling permits return traffic automatically, matching the behavior of AWS Security Groups.',
        practicalOutcome: 'Design layered network defense: stateful Security Groups on compute, stateless NACLs on subnets.'
      },
      {
        leftFoundation: 'TLS certificates and private keys',
        rightTechnology: 'HashiCorp Vault, cert-manager',
        connection: 'Mutual TLS (mTLS) uses X.509 certificates for bidirectional client and server identity verification.',
        practicalOutcome: 'Implement automated certificate rotation so expired TLS certificates never cause outages.'
      },
      {
        leftFoundation: 'Secret files and environment variables',
        rightTechnology: 'Kubernetes Secrets, HashiCorp Vault',
        connection: 'Storing secrets in plaintext files or source control risks catastrophic credential leaks.',
        practicalOutcome: 'Inject dynamic short-lived credentials from Vault into containers at runtime.'
      },
      {
        leftFoundation: 'Audit logs (auditd, ausearch)',
        rightTechnology: 'Falco, cloud audit trails',
        connection: 'Linux audit records provide an immutable log of who executed commands and accessed files.',
        practicalOutcome: 'Meet SOC 2 and ISO 27001 compliance standards with centralized tamper-evident audit logging.'
      },
      {
        leftFoundation: 'Package management security',
        rightTechnology: 'Trivy vulnerability scanning',
        connection: 'System packages (apt, dnf) and application dependencies must be tracked against known CVE databases.',
        practicalOutcome: 'Block CI/CD deployment pipelines if container images contain CRITICAL or HIGH severity CVEs.'
      },
      {
        leftFoundation: 'File integrity monitoring (AIDE, tripwire)',
        rightTechnology: 'Runtime security and intrusion detection',
        connection: 'Hashing files detects when an attacker modifies system binaries (/bin/login, /etc/pam.d).',
        practicalOutcome: 'Detect container filesystem tampering and unexpected binary modifications in production.'
      }
    ],
    tools: [
      {
        name: 'HashiCorp Vault',
        category: 'Secrets & Identity Management',
        description: 'Secrets management, authentication, dynamic credentials, secret rotation and encryption as a service.',
        keyConcepts: ['Dynamic secrets', 'Transit encryption', 'Secret leasing & TTL', 'Kubernetes auth method', 'Policies']
      },
      {
        name: 'Trivy',
        category: 'Comprehensive Security Scanner',
        description: 'Container image, filesystem, dependency, git repository and IaC vulnerability scanning.',
        keyConcepts: ['CVE scanning', 'Misconfiguration detection', 'SBOM generation', 'CI/CD integration', 'Secret scanning']
      },
      {
        name: 'Falco',
        category: 'Cloud-Native Runtime Security',
        description: 'Runtime threat detection and suspicious system activity based on Linux kernel system calls.',
        keyConcepts: ['Kernel event capture', 'Custom security rules', 'Kubernetes audit integration', 'Real-time alerting']
      },
      {
        name: 'SOPS (Secrets OPerationS)',
        category: 'GitOps Secrets Encryption',
        description: 'Encrypted configuration and secrets in Git workflows using KMS, PGP, or Age keys.',
        keyConcepts: ['In-place encryption', 'KMS integration', 'ArgoCD plugin', 'Key rotation']
      },
      {
        name: 'cert-manager',
        category: 'X.509 Certificate Controller',
        description: 'TLS certificate provisioning and automatic renewal in Kubernetes from Let’s Encrypt, Vault, or Private CAs.',
        keyConcepts: ['Issuer & ClusterIssuer', 'Certificate CRDs', 'ACME HTTP-01 / DNS-01', 'Automatic renewal']
      }
    ],
    practicalOutcome: 'You can secure Docker containers, restrict application permissions, detect suspicious processes, scan images and manage secrets safely.'
  },
  {
    id: 'cloud',
    sectionNumber: 6,
    title: 'Networking & Linux administration → AWS Cloud infrastructure',
    category: 'cloud',
    foundationSummary: 'Operating systems, networking, storage, security and virtualization.',
    mappings: [
      {
        leftFoundation: 'IP addressing & Subnetting',
        rightTechnology: 'Amazon VPC CIDR & Subnets',
        connection: 'A Virtual Private Cloud (VPC) is a logically isolated virtual network defined by an IPv4 CIDR block.',
        practicalOutcome: 'Architect multi-tier VPCs with public, private, and database subnets across multiple Availability Zones.'
      },
      {
        leftFoundation: 'Routing tables',
        rightTechnology: 'AWS Route Tables',
        connection: 'Directs subnet traffic to local VPC endpoints, Internet Gateways, or NAT Gateways.',
        practicalOutcome: 'Configure private subnet route tables so instances route internet requests through a NAT Gateway.'
      },
      {
        leftFoundation: 'Default gateway',
        rightTechnology: 'Internet Gateway (IGW)',
        connection: 'The target for 0.0.0.0/0 in public route tables, translating private IPs to public IPs via 1:1 NAT.',
        practicalOutcome: 'Attach an Internet Gateway to enable bidirectional internet access for public bastion and load balancer subnets.'
      },
      {
        leftFoundation: 'NAT and PAT',
        rightTechnology: 'AWS NAT Gateway',
        connection: 'Allows private instances to access external software repositories without exposing them to inbound internet attacks.',
        practicalOutcome: 'Deploy managed NAT Gateways per AZ to ensure high availability for container image pulls and package updates.'
      },
      {
        leftFoundation: 'Stateful firewalling',
        rightTechnology: 'AWS Security Groups',
        connection: 'Acts as a virtual stateful firewall at the EC2 instance / ENI level, automatically permitting return traffic.',
        practicalOutcome: 'Implement security group chaining (e.g. App SG allows inbound 3306 only from Web SG).'
      },
      {
        leftFoundation: 'Stateless packet filtering',
        rightTechnology: 'Network ACLs (NACLs)',
        connection: 'Operates at the subnet boundary with ordered numeric allow/deny rules, requiring explicit ephemeral port returns.',
        practicalOutcome: 'Block specific malicious IP ranges or subnets at the network perimeter before reaching instances.'
      },
      {
        leftFoundation: 'DNS resolution',
        rightTechnology: 'Amazon Route 53',
        connection: 'Highly available, scalable cloud DNS service with health checks and sophisticated routing policies.',
        practicalOutcome: 'Configure latency, weighted, failover, and geolocation DNS routing across multi-region deployments.'
      },
      {
        leftFoundation: 'HTTP/HTTPS load balancing',
        rightTechnology: 'Application Load Balancer (ALB)',
        connection: 'Layer 7 proxy terminating TLS and routing HTTP requests based on host headers, URL paths, and query parameters.',
        practicalOutcome: 'Direct /api/* requests to backend container target groups and /* to frontend static services.'
      },
      {
        leftFoundation: 'TCP/UDP load balancing',
        rightTechnology: 'Network Load Balancer (NLB)',
        connection: 'Layer 4 proxy capable of handling millions of requests per second with ultra-low latency and static IPs.',
        practicalOutcome: 'Load balance non-HTTP traffic, gRPC, and Kubernetes API servers with elastic scale.'
      },
      {
        leftFoundation: 'TLS Certificates',
        rightTechnology: 'AWS Certificate Manager (ACM)',
        connection: 'Provisions, manages, and automatically renews public and private SSL/TLS certificates.',
        practicalOutcome: 'Bind free ACM certificates to ALBs and CloudFront distributions with automated DNS validation.'
      },
      {
        leftFoundation: 'Network interfaces',
        rightTechnology: 'Elastic Network Interface (ENI)',
        connection: 'A virtual network card with private IPs, MAC address, and security groups that can be attached to instances.',
        practicalOutcome: 'Allocate secondary private IPs and attach multiple ENIs for high-density container hosting.'
      },
      {
        leftFoundation: 'Shared filesystems (NFS)',
        rightTechnology: 'Amazon EFS (Elastic File System)',
        connection: 'Managed POSIX-compliant NFS filesystem that mounts concurrently across thousands of Linux instances.',
        practicalOutcome: 'Mount shared configuration and media storage into container pods across multiple Availability Zones.'
      },
      {
        leftFoundation: 'Block storage & partitions',
        rightTechnology: 'Amazon EBS (Elastic Block Store)',
        connection: 'Raw virtual hard drives attached over network to EC2, formatted with ext4/XFS filesystems.',
        practicalOutcome: 'Tune EBS volume types (gp3, io2), provision IOPS, and take crash-consistent snapshots for backups.'
      },
      {
        leftFoundation: 'Object storage',
        rightTechnology: 'Amazon S3 (Simple Storage Service)',
        connection: 'Scalable REST-based storage for unstructured files, accessible over HTTP APIs rather than filesystem mounts.',
        practicalOutcome: 'Store build artifacts, backup tarballs, and static assets with lifecycle tiering to Glacier.'
      },
      {
        leftFoundation: 'SSH & Linux administration',
        rightTechnology: 'Amazon EC2 operations',
        connection: 'Virtual servers running Linux distributions (Ubuntu, Amazon Linux 2023, RHEL) configured through cloud-init.',
        practicalOutcome: 'Launch instances, configure user-data bootstrap scripts, and manage secure remote access with SSM Session Manager.'
      },
      {
        leftFoundation: 'Linux process execution',
        rightTechnology: 'Amazon ECS and Amazon EKS',
        connection: 'Managed container orchestrators that run Docker containers on managed EC2 instances or serverless AWS Fargate.',
        practicalOutcome: 'Deploy production microservices with autoscaling, IAM roles for service accounts (IRSA), and CloudWatch logs.'
      }
    ],
    tools: [
      {
        name: 'Amazon VPC',
        category: 'Cloud Networking',
        description: 'VPC, CIDR, subnet design, route tables, IGW, NAT Gateway, Security Groups and NACLs.',
        keyConcepts: ['Subnet design', 'Route tables', 'Internet Gateways', 'NAT Gateways', 'VPC Peering & Endpoints']
      },
      {
        name: 'Amazon EC2',
        category: 'Cloud Compute',
        description: 'Linux administration, instances, AMIs, EBS, security, SSH and instance monitoring.',
        keyConcepts: ['Instance families', 'EBS optimization', 'User data scripts', 'SSM Session Manager', 'Auto Scaling Groups']
      },
      {
        name: 'AWS ALB and NLB',
        category: 'Elastic Load Balancing',
        description: 'HTTP routing, TCP load balancing, target groups, health checks, TLS and availability.',
        keyConcepts: ['Target groups', 'Path routing', 'TLS termination', 'Cross-zone load balancing', 'Connection draining']
      },
      {
        name: 'Amazon Route 53',
        category: 'DNS & Traffic Management',
        description: 'DNS records, domain resolution, routing policies and health checks.',
        keyConcepts: ['Hosted zones', 'Alias records', 'Failover routing', 'Health checks', 'Split-view DNS']
      },
      {
        name: 'Amazon EKS & ECS',
        category: 'Container Orchestration',
        description: 'Managed Kubernetes and AWS-native container orchestration with Fargate.',
        keyConcepts: ['Managed node groups', 'Fargate profiles', 'IRSA security', 'Task definitions', 'VPC CNI integration']
      },
      {
        name: 'AWS IAM',
        category: 'Identity & Access Control',
        description: 'Users, groups, roles, policies, trust relationships, temporary credentials and least privilege.',
        keyConcepts: ['IAM roles', 'AssumeRole trust policies', 'Least privilege', 'Service accounts (IRSA)', 'MFA enforcement']
      },
      {
        name: 'Storage (S3, EBS, EFS)',
        category: 'Cloud Storage Ecosystem',
        description: 'Object storage, block storage, shared filesystems, snapshots, backup and recovery.',
        keyConcepts: ['S3 bucket policies', 'EBS gp3 volumes', 'EFS multi-AZ mounts', 'Lifecycle rules', 'KMS encryption']
      }
    ],
    practicalOutcome: 'You can design a VPC, launch EC2 instances in private subnets, configure internet access through NAT, expose applications using ALB and troubleshoot connectivity.'
  },
  {
    id: 'kubernetes',
    sectionNumber: 7,
    title: 'Linux + Networking + Containers → Kubernetes',
    category: 'kubernetes',
    foundationSummary: 'Combines container runtime, Linux resource management, networking, storage and distributed systems.',
    mappings: [
      {
        leftFoundation: 'Linux processes & PID namespaces',
        rightTechnology: 'Pods and container processes',
        connection: 'A Pod is a group of co-located containers sharing the same Linux network, IPC, and UTS namespaces.',
        practicalOutcome: 'Run helper sidecar containers (proxies, log shippers) communicating over localhost inside the same Pod.'
      },
      {
        leftFoundation: 'cgroups (CPU/memory accounting)',
        rightTechnology: 'Resource requests and limits',
        connection: 'Requests determine scheduling placement; limits configure cgroup cpu.max and memory.max throttles.',
        practicalOutcome: 'Prevent noisy neighbor containers from starving node memory and causing cluster-wide node pressure.'
      },
      {
        leftFoundation: 'Linux Capabilities & Users',
        rightTechnology: 'Kubernetes SecurityContext',
        connection: 'Configures runAsUser, runAsGroup, readOnlyRootFilesystem, and drops unused Linux capabilities on pods.',
        practicalOutcome: 'Hardened pod configurations that meet the Kubernetes Pod Security Standards (Restricted profile).'
      },
      {
        leftFoundation: 'Mount namespaces & filesystems',
        rightTechnology: 'Volumes, PersistentVolumes (PV) & PVCs',
        connection: 'Kubernetes decouples storage definition (PV) from application claim (PVC) and mounts disks into container namespaces.',
        practicalOutcome: 'Dynamically provision block storage using StorageClasses and bind persistent volumes to database pods.'
      },
      {
        leftFoundation: 'TCP/IP & IP addressing',
        rightTechnology: 'Pod-to-Pod and Service-to-Pod networking',
        connection: 'The Kubernetes network model mandates that every Pod receives its own IP address without NAT.',
        practicalOutcome: 'Troubleshoot pod communication across nodes without port conflicts.'
      },
      {
        leftFoundation: 'DNS resolution & /etc/hosts',
        rightTechnology: 'CoreDNS & Service discovery',
        connection: 'Services create stable DNS records (<service-name>.<namespace>.svc.cluster.local) backed by dynamic endpoints.',
        practicalOutcome: 'Discover microservice endpoints automatically across different namespaces.'
      },
      {
        leftFoundation: 'Routing & Linux bridges / veth pairs',
        rightTechnology: 'Container Network Interface (CNI)',
        connection: 'CNI plugins (Calico, Cilium, AWS VPC CNI) configure veth interfaces, IP allocations, and cross-node packet tunnels.',
        practicalOutcome: 'Choose and configure the right CNI plugin for IPAM, encryption, and network policy enforcement.'
      },
      {
        leftFoundation: 'NAT & packet filtering (iptables / IPVS)',
        rightTechnology: 'kube-proxy and Service ClusterIPs',
        connection: 'ClusterIPs are virtual IPs; kube-proxy translates service IPs to real pod endpoint IPs using iptables or IPVS.',
        practicalOutcome: 'Understand why pinging a ClusterIP fails (no ICMP response) while TCP connections succeed.'
      },
      {
        leftFoundation: 'Process health & exit codes',
        rightTechnology: 'Liveness, readiness, and startup probes',
        connection: 'Kubelet periodically probes HTTP, TCP socket, or exec commands to monitor application responsiveness.',
        practicalOutcome: 'Eliminate downtime during rolling deployments by configuring accurate readiness probes.'
      },
      {
        leftFoundation: 'systemd service management',
        rightTechnology: 'Kubelet & node daemon supervision',
        connection: 'Kubelet runs as a systemd service, watching the API server and orchestrating local container runtimes via CRI.',
        practicalOutcome: 'Inspect kubelet logs using journalctl -u kubelet to diagnose node NotReady status.'
      },
      {
        leftFoundation: 'Linux logs (stdout/stderr)',
        rightTechnology: 'kubectl logs & container log collection',
        connection: 'Kubelet reads container output streams and stores them in /var/log/pods for kubectl logs and log shippers.',
        practicalOutcome: 'Query logs from multi-container pods with kubectl logs <pod> -c <container> --previous.'
      },
      {
        leftFoundation: 'Distributed systems & Raft consensus',
        rightTechnology: 'Kubernetes Control Plane (etcd, API server)',
        connection: 'etcd uses the Raft consensus algorithm to store the desired and actual state of the cluster with strong consistency.',
        practicalOutcome: 'Back up etcd snapshots and plan an odd number of control plane nodes (3 or 5) for high availability.'
      },
      {
        leftFoundation: 'Declarative configuration & Reconciliation',
        rightTechnology: 'Controllers and kube-scheduler',
        connection: 'Controllers continuously loop to reconcile the observed actual state with the user’s desired state.',
        practicalOutcome: 'Deploy Deployments and DaemonSets and trust the controller to replace terminated pods automatically.'
      }
    ],
    tools: [
      {
        name: 'Kubernetes',
        category: 'Container Orchestration Platform',
        description: 'Control plane, worker nodes, Pods, Deployments, StatefulSets, DaemonSets and Jobs.',
        keyConcepts: ['Control plane components', 'Pod lifecycle', 'Deployments & Rollouts', 'ConfigMaps & Secrets', 'RBAC']
      },
      {
        name: 'kubelet & containerd',
        category: 'Node Agent & Runtime',
        description: 'Node management, container lifecycle, and Container Runtime Interface (CRI) execution.',
        keyConcepts: ['CRI gRPC API', 'Pod lifecycle events', 'Volume mounting', 'Node status reporting']
      },
      {
        name: 'kube-proxy & CoreDNS',
        category: 'Service Discovery & Routing',
        description: 'Virtual IP packet routing and internal DNS-based service discovery.',
        keyConcepts: ['iptables mode', 'IPVS mode', 'Corefile config', 'SRV and A records']
      },
      {
        name: 'CNI & CSI',
        category: 'Pluggable Interfaces',
        description: 'Container Network Interface and Container Storage Interface specifications and drivers.',
        keyConcepts: ['IPAM allocation', 'Network overlay encapsulation', 'Storage volume attachments', 'Dynamic provisioning']
      },
      {
        name: 'Helm & Kustomize',
        category: 'Package Management & Templating',
        description: 'Package, template, customize, and version Kubernetes manifests across environments.',
        keyConcepts: ['Chart structure', 'values.yaml overrides', 'Kustomization overlays', 'Release rollbacks']
      },
      {
        name: 'Autoscaling (HPA, VPA, Karpenter)',
        category: 'Elastic Scaling',
        description: 'Horizontal Pod Autoscaler, Vertical Pod Autoscaler, and rapid cloud node provisioning.',
        keyConcepts: ['Metrics Server', 'Custom metrics', 'Target CPU utilization', 'Just-in-time node provisioning']
      },
      {
        name: 'Gateway API & cert-manager',
        category: 'Traffic Ingress & TLS',
        description: 'Role-oriented traffic routing and automated X.509 TLS certificate management.',
        keyConcepts: ['GatewayClass & HTTPRoute', 'Cross-namespace routing', 'ACME validation', 'Automatic TLS']
      },
      {
        name: 'Istio & Argo Rollouts',
        category: 'Advanced Traffic & Delivery',
        description: 'Service mesh traffic management, mTLS security, and canary progressive delivery.',
        keyConcepts: ['Envoy sidecars', 'Traffic splitting', 'Canary analysis', 'Automated rollbacks']
      }
    ],
    practicalOutcome: 'You can deploy an application, expose it, configure resources, debug CrashLoopBackOff, investigate OOMKilled, troubleshoot DNS and network failures, and manage persistent storage.'
  },
  {
    id: 'cicd',
    sectionNumber: 8,
    title: 'Git and version control → CI/CD tools & automation',
    category: 'cicd',
    foundationSummary: 'Version control, source code management, build systems and automation.',
    mappings: [
      {
        leftFoundation: 'Git fundamentals (commits, trees, blobs)',
        rightTechnology: 'GitHub, GitLab, release history',
        connection: 'Git stores snapshots of code changes as cryptographically hashed objects, enabling reproducible builds.',
        practicalOutcome: 'Tag releases, inspect git log, and trace which commit introduced a regression into production.'
      },
      {
        leftFoundation: 'Branches & Git workflows',
        rightTechnology: 'Feature branches, trunk-based development',
        connection: 'Short-lived feature branches isolate changes before automated merge to main.',
        practicalOutcome: 'Implement Trunk-Based Development to minimize long-lived merge conflicts and accelerate releases.'
      },
      {
        leftFoundation: 'Merge and rebase',
        rightTechnology: 'Clean commit histories & PR integration',
        connection: 'Rebase keeps history linear; merge commits provide audit records of team pull requests.',
        practicalOutcome: 'Resolve merge conflicts cleanly and rebase branches before submitting pull requests.'
      },
      {
        leftFoundation: 'Pull Requests & Code Reviews',
        rightTechnology: 'Automated CI status checks',
        connection: 'Pull requests gate code integration on passing automated test suites, linting, and peer approvals.',
        practicalOutcome: 'Configure branch protection rules requiring passing CI checks before merging.'
      },
      {
        leftFoundation: 'Git tags and semver',
        rightTechnology: 'Release versioning & image tagging',
        connection: 'Semantic version tags (v1.2.3) trigger production build pipelines and tag immutable container images.',
        practicalOutcome: 'Automate release notes and tag container images with matching git commit SHAs.'
      },
      {
        leftFoundation: 'Git hooks (pre-commit, pre-push)',
        rightTechnology: 'Local validation pipelines',
        connection: 'Client-side hooks run linters and secret scanners before code is committed to the local repository.',
        practicalOutcome: 'Catch exposed AWS credentials or syntax errors locally using pre-commit frameworks.'
      },
      {
        leftFoundation: 'YAML syntax & structure',
        rightTechnology: 'CI/CD pipeline definitions',
        connection: 'GitHub Actions, GitLab CI, and Kubernetes manifests are written in structured, indented YAML.',
        practicalOutcome: 'Write syntax-valid workflows with arrays, dictionaries, anchors, and multiline string blocks.'
      },
      {
        leftFoundation: 'Shell scripting & exit codes',
        rightTechnology: 'CI runner step execution',
        connection: 'Every pipeline step runs shell commands; exit code 0 indicates success, while non-zero halts the pipeline.',
        practicalOutcome: 'Use set -euo pipefail in build scripts to fail immediately on errors and unset variables.'
      },
      {
        leftFoundation: 'Environment variables & Secrets',
        rightTechnology: 'Pipeline configuration & secret masking',
        connection: 'Dynamic build parameters and sensitive API tokens are passed to runner processes via environment variables.',
        practicalOutcome: 'Store credentials in repository secrets and prevent secret leakage into build logs.'
      },
      {
        leftFoundation: 'Build tools (Maven, npm, Make)',
        rightTechnology: 'Automated compile, test, and package',
        connection: 'Compiles source code, downloads dependency trees, and packages binaries into distribution artifacts.',
        practicalOutcome: 'Cache dependency directories (~/.npm, ~/.m2) to speed up CI build times by 70%.'
      },
      {
        leftFoundation: 'Code quality & testing',
        rightTechnology: 'SonarQube quality gates',
        connection: 'Runs unit tests, integration tests, and static code analysis to enforce code coverage and quality bars.',
        practicalOutcome: 'Block pull requests that fail quality gates or introduce security code smells.'
      },
      {
        leftFoundation: 'Container builds (Dockerfiles)',
        rightTechnology: 'Docker build, BuildKit, ECR registries',
        connection: 'CI pipelines build optimized container images and push them to secure artifact registries.',
        practicalOutcome: 'Implement multi-stage Docker builds to produce lean 20MB production images without build dependencies.'
      }
    ],
    tools: [
      {
        name: 'GitHub Actions',
        category: 'Modern CI/CD Platform',
        description: 'Workflows, triggers, jobs, steps, runners, secrets, artifacts, matrices and reusable workflows.',
        keyConcepts: ['Event triggers (push/PR)', 'Self-hosted runners', 'Action marketplace', 'Matrix strategies', 'Artifacts']
      },
      {
        name: 'Jenkins',
        category: 'Extensible CI/CD Automation',
        description: 'Controller/agent architecture, Jenkinsfiles, pipelines, plugins, credentials and distributed builds.',
        keyConcepts: ['Declarative pipelines', 'Dynamic agent pods', 'Plugin ecosystem', 'Shared libraries', 'Credentials store']
      },
      {
        name: 'GitLab CI/CD',
        category: 'Integrated DevOps Platform',
        description: '.gitlab-ci.yml, stages, jobs, runners, artifacts, caching and deployment environments.',
        keyConcepts: ['Pipeline stages', 'GitLab Runner architecture', 'Cache vs Artifacts', 'Environment variables']
      },
      {
        name: 'SonarQube',
        category: 'Code Quality & Security Gate',
        description: 'Static code analysis, quality gates, bugs, vulnerabilities and code coverage.',
        keyConcepts: ['Quality gates', 'Security hotspots', 'Code smells & bugs', 'Coverage metrics', 'Branch analysis']
      },
      {
        name: 'JFrog Artifactory',
        category: 'Universal Artifact Repository',
        description: 'Artifact repositories, package storage, container registries, build info and security scanning.',
        keyConcepts: ['Binary management', 'Checksum-based storage', 'Container registry', 'Access tokens', 'Promotion pipelines']
      }
    ],
    practicalOutcome: 'Build a complete pipeline where a developer pushes code to GitHub, tests run automatically, a Docker image is built and pushed to ECR, and the application is verified.'
  },
  {
    id: 'iac',
    sectionNumber: 9,
    title: 'Infrastructure concepts and APIs → Infrastructure as Code (IaC)',
    category: 'iac',
    foundationSummary: 'Cloud architecture, resources, APIs, state, configuration and declarative programming.',
    mappings: [
      {
        leftFoundation: 'Desired state vs actual state',
        rightTechnology: 'Declarative IaC (Terraform, CloudFormation)',
        connection: 'You declare what the infrastructure should look like; the tool computes differences and applies changes.',
        practicalOutcome: 'Safely preview infrastructure changes with terraform plan before executing mutations.'
      },
      {
        leftFoundation: 'Cloud resource lifecycle & APIs',
        rightTechnology: 'Terraform resource management',
        connection: 'Cloud providers expose REST APIs (Create, Read, Update, Delete); IaC providers wrap these API calls.',
        practicalOutcome: 'Manage cloud resources idempotently without clicking through web management consoles.'
      },
      {
        leftFoundation: 'Resource dependencies & DAGs',
        rightTechnology: 'Terraform dependency graph',
        connection: 'IaC tools build a Directed Acyclic Graph (DAG) to determine which resources can be created in parallel.',
        practicalOutcome: 'Understand explicit (depends_on) vs implicit dependencies between subnets, routes, and instances.'
      },
      {
        leftFoundation: 'State files & Resource IDs',
        rightTechnology: 'Terraform state management & remote backends',
        connection: 'Terraform maps declared HCL resources to real-world cloud IDs in a JSON state file.',
        practicalOutcome: 'Configure S3 remote backends with DynamoDB state locking to prevent concurrent state corruption.'
      },
      {
        leftFoundation: 'Variables, loops & expressions',
        rightTechnology: 'Reusable Terraform modules',
        connection: 'Modular programming allows teams to standardize VPC, database, and cluster configurations.',
        practicalOutcome: 'Write reusable Terraform modules that provision identical staging and production environments.'
      },
      {
        leftFoundation: 'SSH & remote command execution',
        rightTechnology: 'Ansible agentless configuration',
        connection: 'Ansible connects over standard SSH using Python on the remote node without installing special agents.',
        practicalOutcome: 'Manage hundreds of Linux hosts simultaneously using SSH key authentication.'
      },
      {
        leftFoundation: 'Idempotency in configuration',
        rightTechnology: 'Ansible playbooks & tasks',
        connection: 'Executing a task multiple times produces the exact same result without unintended side effects.',
        practicalOutcome: 'Run configuration playbooks repeatedly with confidence that only changed settings are applied.'
      },
      {
        leftFoundation: 'Templating (Jinja2) & Config files',
        rightTechnology: 'Ansible templates',
        connection: 'Injects dynamic variables (hostnames, IP addresses, database URLs) into static configuration files.',
        practicalOutcome: 'Generate customized Nginx and systemd service configurations automatically across server fleets.'
      },
      {
        leftFoundation: 'Drift detection & reconciliation',
        rightTechnology: 'IaC drift management & GitOps',
        connection: 'Detects when someone makes manual "out-of-band" changes in the cloud console versus declared code.',
        practicalOutcome: 'Run automated drift detection pipelines to enforce infrastructure consistency and compliance.'
      }
    ],
    tools: [
      {
        name: 'Terraform',
        category: 'Declarative Cloud Provisioning',
        description: 'Learn providers, resources, data sources, variables, outputs, modules, state files, backends, locking, workspaces and drift management.',
        keyConcepts: ['HCL syntax', 'State backends & S3 locking', 'Terraform plan/apply', 'Module authoring', 'Terraform import']
      },
      {
        name: 'Ansible',
        category: 'Agentless Configuration Management',
        description: 'Learn inventories, ad-hoc commands, playbooks, modules, roles, handlers, templates, variables and idempotency.',
        keyConcepts: ['SSH transport', 'Playbooks & Tasks', 'Roles & Collections', 'Jinja2 templates', 'Ansible Vault encryption']
      },
      {
        name: 'HashiCorp Vault',
        category: 'Secrets Management & PKI',
        description: 'Learn secret storage, authentication methods, policies, dynamic secrets, leasing, rotation and auditing.',
        keyConcepts: ['Dynamic credentials', 'AppRole auth', 'PKI engine', 'Vault agent', 'Secret rotation']
      }
    ],
    practicalOutcome: 'Provision AWS infrastructure using code, manage configuration across multiple servers, detect infrastructure drift and securely manage secrets.'
  },
  {
    id: 'mesh',
    sectionNumber: 10,
    title: 'Networking and security → Service mesh and API infrastructure',
    category: 'mesh',
    foundationSummary: 'HTTP, HTTPS, DNS, TLS, certificates, proxies and load balancing.',
    mappings: [
      {
        leftFoundation: 'HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)',
        rightTechnology: 'Modern service-to-service communication',
        connection: 'HTTP/2 introduces multiplexed streams over a single TCP connection, eliminating head-of-line blocking.',
        practicalOutcome: 'Configure high-throughput gRPC microservice communication through Envoy proxies.'
      },
      {
        leftFoundation: 'TLS Handshake & Mutual TLS (mTLS)',
        rightTechnology: 'Service mesh security (Istio, Linkerd)',
        connection: 'Sidecar proxies automatically encrypt and authenticate all east-west traffic using ephemeral certificates.',
        practicalOutcome: 'Enforce zero-trust network encryption across microservices without modifying application source code.'
      },
      {
        leftFoundation: 'Reverse proxies & sidecar pattern',
        rightTechnology: 'Envoy proxy architecture',
        connection: 'Sidecar proxies run alongside each application container, intercepting all inbound and outbound network traffic.',
        practicalOutcome: 'Inspect Envoy listener and cluster stats to diagnose upstream connection drops.'
      },
      {
        leftFoundation: 'Traffic routing & splitting',
        rightTechnology: 'Canary deployments & Blue-Green rollouts',
        connection: 'Directs 95% of traffic to v1 and 5% of traffic to v2 based on HTTP headers, cookies, or weights.',
        practicalOutcome: 'Test new application releases in production with real users before completing full rollouts.'
      },
      {
        leftFoundation: 'Retries, timeouts & circuit breakers',
        rightTechnology: 'Resilient distributed systems',
        connection: 'Prevents cascading failures by halting calls to failing downstream services after consecutive errors.',
        practicalOutcome: 'Configure Istio DestinationRules with outlier detection to isolate unhealthy service instances.'
      },
      {
        leftFoundation: 'Connection pooling & keep-alives',
        rightTechnology: 'High-performance API gateways',
        connection: 'Reuses existing established TCP connections rather than initiating new handshakes on every request.',
        practicalOutcome: 'Reduce microservice p99 response times and eliminate socket exhaustion under heavy load.'
      },
      {
        leftFoundation: 'East-west vs north-south traffic',
        rightTechnology: 'Ingress Gateways vs Service Mesh',
        connection: 'North-south manages traffic entering the cluster; east-west manages communication between internal services.',
        practicalOutcome: 'Architect unified traffic policies across external API gateways and internal service meshes.'
      }
    ],
    tools: [
      {
        name: 'Istio',
        category: 'Enterprise Service Mesh',
        description: 'Learn service mesh architecture, Envoy proxies, mTLS, traffic management, retries, canary releases and telemetry.',
        keyConcepts: ['VirtualServices & DestinationRules', 'Automatic mTLS', 'Envoy sidecars', 'Telemetry & tracing', 'Egress gateways']
      },
      {
        name: 'Linkerd',
        category: 'Ultralight Service Mesh',
        description: 'Learn lightweight service mesh, automatic mTLS, service reliability, traffic metrics and observability.',
        keyConcepts: ['Rust-based micro-proxy', 'Zero-config mTLS', 'Traffic tap', 'Service profiles', 'Low memory footprint']
      },
      {
        name: 'Envoy Proxy',
        category: 'High-Performance Edge & Service Proxy',
        description: 'Learn proxy architecture, listeners, clusters, endpoints, filters and advanced traffic management.',
        keyConcepts: ['Listeners & routes', 'Upstream clusters', 'Filter chains', 'Dynamic discovery (xDS)', 'Connection draining']
      }
    ],
    practicalOutcome: 'You should understand how multiple microservices communicate securely, how traffic is distributed and how to debug latency, TLS failures and service-to-service communication problems.'
  },
  {
    id: 'sre',
    sectionNumber: 11,
    title: 'Linux performance and reliability → SRE and production engineering',
    category: 'sre',
    foundationSummary: 'CPU, memory, disk I/O, networking, application performance and distributed systems.',
    mappings: [
      {
        leftFoundation: 'CPU scheduling & run queue latency',
        rightTechnology: 'Performance engineering & CPU profiling',
        connection: 'Processes wait in CPU run queues when threads exceed available cores, causing latency spikes.',
        practicalOutcome: 'Diagnose CPU starvation and tune thread pools to match available container CPU limits.'
      },
      {
        leftFoundation: 'Memory management & cache thrashing',
        rightTechnology: 'Memory leak detection & profiling',
        connection: 'Continuous heap allocation without garbage collection causes memory leaks and eventual OOM kills.',
        practicalOutcome: 'Profile application heap dumps to isolate object retention leaks before production incidents.'
      },
      {
        leftFoundation: 'Disk I/O, IOPS & queue depth',
        rightTechnology: 'Storage performance analysis',
        connection: 'Synchronous fsync calls block application threads when disk queue depths exceed IOPS capacity.',
        practicalOutcome: 'Optimize database write performance using asynchronous logging and high-IOPS storage volumes.'
      },
      {
        leftFoundation: 'Network latency & TCP retransmissions',
        rightTechnology: 'Network performance monitoring & SLOs',
        connection: 'Packet drops trigger TCP backoff algorithms, multiplying round-trip times and degrading user SLAs.',
        practicalOutcome: 'Identify bad network switches, MTU black holes, and cross-region connection degradation.'
      },
      {
        leftFoundation: 'Concurrency & thread contention',
        rightTechnology: 'Load testing & capacity planning',
        connection: 'Lock contention in multi-threaded code limits throughput regardless of how many CPU cores are added.',
        practicalOutcome: 'Run k6 load tests to discover maximum requests-per-second breaking points and thread bottlenecks.'
      },
      {
        leftFoundation: 'Error rates & availability',
        rightTechnology: 'SLIs, SLOs and Error Budgets',
        connection: 'Defines the quantitative target for service reliability based on user experience rather than raw uptime.',
        practicalOutcome: 'Calculate error budgets and halt risky feature deployments when reliability targets are breached.'
      },
      {
        leftFoundation: 'Failure modes & fault injection',
        rightTechnology: 'Chaos Engineering (Chaos Mesh)',
        connection: 'Intentionally injecting pod terminations, network latency, and disk corruptions verifies resilience.',
        practicalOutcome: 'Validate that services automatically fail over to secondary replicas during Availability Zone outages.'
      },
      {
        leftFoundation: 'Incident response & postmortems',
        rightTechnology: 'Blameless Post-Incident Reviews (PIR)',
        connection: 'Root cause analysis focuses on systemic failure modes rather than individual human error.',
        practicalOutcome: 'Write actionable, blameless incident reviews that prevent repeat outages.'
      }
    ],
    tools: [
      {
        name: 'k6',
        category: 'Load & Performance Testing',
        description: 'Modern developer-centric load testing tool for APIs, microservices, and websites.',
        keyConcepts: ['Virtual users (VUs)', 'Latency thresholds', 'Scenario execution', 'Protocol support (HTTP/gRPC/WS)']
      },
      {
        name: 'Pyroscope',
        category: 'Continuous Profiling Platform',
        description: 'Continuous profiling platform to find performance bottlenecks and reduce cloud compute costs.',
        keyConcepts: ['Flame graphs', 'CPU & memory profiling', 'Zero-overhead agents', 'Differential profiling']
      },
      {
        name: 'Chaos Mesh',
        category: 'Cloud-Native Chaos Engineering',
        description: 'Fault-injection platform for Kubernetes to test network latency, packet loss, pod failures, and clock skew.',
        keyConcepts: ['NetworkChaos', 'PodChaos', 'StressChaos', 'Scheduled experiments', 'Automated recovery']
      },
      {
        name: 'Alertmanager & PagerDuty',
        category: 'Incident Alerting & On-Call',
        description: 'Deduplicate, group, and route high-priority alerts to on-call engineers with escalation policies.',
        keyConcepts: ['Alert grouping', 'Inhibition rules', 'Silences & maintenance windows', 'Escalation policies']
      }
    ],
    practicalOutcome: 'Investigate production incidents, identify performance bottlenecks, plan capacity, define SLOs and improve application reliability.'
  }
];

export const masterIndexLevels: MasterLevel[] = [
  { level: 1, foundation: 'Linux basics', technologies: 'Ubuntu, Bash, files, users, permissions', phase: 'foundation' },
  { level: 2, foundation: 'Networking basics', technologies: 'TCP/IP, DNS, HTTP, ports, subnets', phase: 'foundation' },
  { level: 3, foundation: 'Git and programming', technologies: 'Git, GitHub, Python, YAML, scripting', phase: 'foundation' },
  { level: 4, foundation: 'Linux internals', technologies: 'Namespaces, cgroups, system calls, signals', phase: 'foundation' },
  { level: 5, foundation: 'Container fundamentals', technologies: 'Docker, Docker Compose, containerd, Podman', phase: 'core' },
  { level: 6, foundation: 'Cloud infrastructure', technologies: 'AWS EC2, VPC, IAM, S3, EBS, Route 53', phase: 'core' },
  { level: 7, foundation: 'Infrastructure automation', technologies: 'Terraform, Ansible, HashiCorp Vault', phase: 'infrastructure' },
  { level: 8, foundation: 'CI/CD pipelines', technologies: 'GitHub Actions, Jenkins, GitLab CI, SonarQube', phase: 'core' },
  { level: 9, foundation: 'Container orchestration', technologies: 'Kubernetes core, kubelet, Pods, Deployments', phase: 'infrastructure' },
  { level: 10, foundation: 'Kubernetes networking', technologies: 'CNI, CoreDNS, Calico, Cilium, Ingress', phase: 'infrastructure' },
  { level: 11, foundation: 'GitOps deployment', technologies: 'Argo CD, Flux, Helm, Kustomize', phase: 'infrastructure' },
  { level: 12, foundation: 'Monitoring', technologies: 'Prometheus, Grafana, CloudWatch, node_exporter', phase: 'operations' },
  { level: 13, foundation: 'Logging', technologies: 'Loki, Fluent Bit, ELK stack, logrotate', phase: 'operations' },
  { level: 14, foundation: 'Observability & APM', technologies: 'Datadog, New Relic, OpenTelemetry, Jaeger', phase: 'operations' },
  { level: 15, foundation: 'Cloud-native security', technologies: 'Trivy, Falco, Vault, AppArmor, SELinux', phase: 'operations' },
  { level: 16, foundation: 'Service mesh', technologies: 'Istio, Linkerd, Envoy proxy, mTLS', phase: 'reliability' },
  { level: 17, foundation: 'Advanced Linux & eBPF', technologies: 'eBPF, bpftrace, perf, Cilium Hubble', phase: 'reliability' },
  { level: 18, foundation: 'Performance engineering', technologies: 'k6 load testing, Pyroscope profiling, capacity planning', phase: 'reliability' },
  { level: 19, foundation: 'SRE practices', technologies: 'SLI, SLO, SLA, error budgets, blameless PIRs', phase: 'reliability' },
  { level: 20, foundation: 'Production engineering', technologies: 'Chaos engineering, disaster recovery, incident management', phase: 'reliability' }
];

export const sampleProgressionSteps: SampleProgressionStep[] = [
  {
    step: 1,
    action: 'Inspect cgroups on Linux host',
    level: 'Linux',
    command: 'ls -lah /sys/fs/cgroup/memory/\ncat /sys/fs/cgroup/memory/memory.limit_in_bytes',
    explanation: 'See raw kernel cgroups hierarchy directly on an Ubuntu VM. Understand where limits live.'
  },
  {
    step: 2,
    action: 'Run a memory-intensive process on Linux',
    level: 'Linux',
    command: 'python3 -c "a = [\'x\' * 1024 * 1024 for _ in range(500)]"',
    explanation: 'Run a memory-consuming script and monitor RSS growth using `ps -o pid,rss,cmd`.'
  },
  {
    step: 3,
    action: 'Apply Linux cgroup restriction directly',
    level: 'Linux',
    command: 'sudo cgcreate -g memory:limited_group\nsudo cgset -r memory.limit_in_bytes=100M limited_group\nsudo cgexec -g memory:limited_group python3 -c "..."',
    explanation: 'Watch the process get terminated by the Linux OOM killer when it exceeds 100M.'
  },
  {
    step: 4,
    action: 'Run Docker container with memory limits',
    level: 'Docker',
    command: 'docker run --name mem-test --memory="100m" python:3.11 python -c "a = [\'x\'*1024*1024 for _ in range(300)]"',
    explanation: 'Docker passes the --memory parameter straight to the underlying Linux cgroup memory.max.'
  },
  {
    step: 5,
    action: 'Inspect Docker container exit status',
    level: 'Docker',
    command: 'docker inspect mem-test --format \'{{.State.OOMKilled}} (ExitCode: {{.State.ExitCode}})\'',
    explanation: 'Confirm OOMKilled=true with ExitCode=137 (128 + 9 SIGKILL emitted by Linux kernel).'
  },
  {
    step: 6,
    action: 'Deploy Kubernetes Pod with resource limits',
    level: 'Kubernetes',
    command: 'kubectl apply -f - <<EOF\napiVersion: v1\nkind: Pod\nmetadata:\n  name: mem-test-pod\nspec:\n  containers:\n  - name: mem-test\n    image: python:3.11\n    command: ["python", "-c", "a = [\'x\'*1024*1024 for _ in range(300)]"]\n    resources:\n      limits:\n        memory: "100Mi"\nEOF',
    explanation: 'Kubernetes sets container runtime cgroup limits matching the pod manifest values.'
  },
  {
    step: 7,
    action: 'Investigate Kubernetes OOMKilled event',
    level: 'Kubernetes',
    command: 'kubectl get pod mem-test-pod\nkubectl describe pod mem-test-pod',
    explanation: 'Notice Last State: Terminated with Reason: OOMKilled. You understand the exact same Linux mechanism at every level!'
  }
];

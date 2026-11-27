import type { Course } from '../types';

// Nineteen additional tracks. Linux keeps its existing c1 identity and curriculum.
const rawDevopsCourses: Course[] = [
  {
    "id": "c2",
    "title": "Networking",
    "description": "Networking for DevOps engineers: network foundations, linux networking, connectivity & security, network troubleshooting. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Networking",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Networking",
      "Networking",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c2_m1",
        "courseId": "c2",
        "title": "1. Network foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c2_m1_l1",
            "moduleId": "c2_m1",
            "title": "OSI & TCP/IP models",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.",
            "content": "# OSI & TCP/IP models\n\n## Learning goal\nUnderstand osi & tcp/ip models as part of Networking: network foundations.\n\n## Core concepts\nSeparate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.\n\n## Topics in this module\n- OSI & TCP/IP models\n- IPv4, IPv6 & CIDR\n- TCP, UDP & ports\n\n## Guided practice\nDraw the path from a client to a web service and label address, port, transport and each dependency.\n\nFor this topic, focus your notes on **OSI & TCP/IP models**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for osi & tcp/ip models. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does osi & tcp/ip models solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m1_l2",
            "moduleId": "c2_m1",
            "title": "IPv4, IPv6 & CIDR",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.",
            "content": "# IPv4, IPv6 & CIDR\n\n## Learning goal\nUnderstand ipv4, ipv6 & cidr as part of Networking: network foundations.\n\n## Core concepts\nSeparate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.\n\n## Topics in this module\n- OSI & TCP/IP models\n- IPv4, IPv6 & CIDR\n- TCP, UDP & ports\n\n## Guided practice\nDraw the path from a client to a web service and label address, port, transport and each dependency.\n\nFor this topic, focus your notes on **IPv4, IPv6 & CIDR**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ipv4, ipv6 & cidr. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ipv4, ipv6 & cidr solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m1_l3",
            "moduleId": "c2_m1",
            "title": "TCP, UDP & ports",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.",
            "content": "# TCP, UDP & ports\n\n## Learning goal\nUnderstand tcp, udp & ports as part of Networking: network foundations.\n\n## Core concepts\nSeparate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.\n\n## Topics in this module\n- OSI & TCP/IP models\n- IPv4, IPv6 & CIDR\n- TCP, UDP & ports\n\n## Guided practice\nDraw the path from a client to a web service and label address, port, transport and each dependency.\n\nFor this topic, focus your notes on **TCP, UDP & ports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tcp, udp & ports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does tcp, udp & ports solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          }
        ]
      },
      {
        "id": "c2_m2",
        "courseId": "c2",
        "title": "2. Linux networking",
        "order": 2,
        "lessons": [
          {
            "id": "c2_m2_l1",
            "moduleId": "c2_m2",
            "title": "Interfaces & addresses",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.",
            "content": "# Interfaces & addresses\n\n## Learning goal\nUnderstand interfaces & addresses as part of Networking: linux networking.\n\n## Core concepts\nInterface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.\n\n## Topics in this module\n- Interfaces & addresses\n- Routing & gateways\n- DNS resolution\n\n## Guided practice\nCompare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.\n\nFor this topic, focus your notes on **Interfaces & addresses**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for interfaces & addresses. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does interfaces & addresses solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m2_l2",
            "moduleId": "c2_m2",
            "title": "Routing & gateways",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.",
            "content": "# Routing & gateways\n\n## Learning goal\nUnderstand routing & gateways as part of Networking: linux networking.\n\n## Core concepts\nInterface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.\n\n## Topics in this module\n- Interfaces & addresses\n- Routing & gateways\n- DNS resolution\n\n## Guided practice\nCompare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.\n\nFor this topic, focus your notes on **Routing & gateways**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & gateways. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does routing & gateways solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m2_l3",
            "moduleId": "c2_m2",
            "title": "DNS resolution",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.",
            "content": "# DNS resolution\n\n## Learning goal\nUnderstand dns resolution as part of Networking: linux networking.\n\n## Core concepts\nInterface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.\n\n## Topics in this module\n- Interfaces & addresses\n- Routing & gateways\n- DNS resolution\n\n## Guided practice\nCompare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.\n\nFor this topic, focus your notes on **DNS resolution**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dns resolution. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dns resolution solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          }
        ]
      },
      {
        "id": "c2_m3",
        "courseId": "c2",
        "title": "3. Connectivity & security",
        "order": 3,
        "lessons": [
          {
            "id": "c2_m3_l1",
            "moduleId": "c2_m3",
            "title": "Socket inspection",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.",
            "content": "# Socket inspection\n\n## Learning goal\nUnderstand socket inspection as part of Networking: connectivity & security.\n\n## Core concepts\nA timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.\n\n## Topics in this module\n- Socket inspection\n- Host & cloud firewalls\n- TLS & certificates\n\n## Guided practice\nInspect a local test server with ss and curl; explain one listener, routing and certificate failure.\n\nFor this topic, focus your notes on **Socket inspection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for socket inspection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does socket inspection solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m3_l2",
            "moduleId": "c2_m3",
            "title": "Host & cloud firewalls",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.",
            "content": "# Host & cloud firewalls\n\n## Learning goal\nUnderstand host & cloud firewalls as part of Networking: connectivity & security.\n\n## Core concepts\nA timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.\n\n## Topics in this module\n- Socket inspection\n- Host & cloud firewalls\n- TLS & certificates\n\n## Guided practice\nInspect a local test server with ss and curl; explain one listener, routing and certificate failure.\n\nFor this topic, focus your notes on **Host & cloud firewalls**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for host & cloud firewalls. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does host & cloud firewalls solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m3_l3",
            "moduleId": "c2_m3",
            "title": "TLS & certificates",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.",
            "content": "# TLS & certificates\n\n## Learning goal\nUnderstand tls & certificates as part of Networking: connectivity & security.\n\n## Core concepts\nA timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.\n\n## Topics in this module\n- Socket inspection\n- Host & cloud firewalls\n- TLS & certificates\n\n## Guided practice\nInspect a local test server with ss and curl; explain one listener, routing and certificate failure.\n\nFor this topic, focus your notes on **TLS & certificates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tls & certificates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does tls & certificates solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          }
        ]
      },
      {
        "id": "c2_m4",
        "courseId": "c2",
        "title": "4. Network troubleshooting",
        "order": 4,
        "lessons": [
          {
            "id": "c2_m4_l1",
            "moduleId": "c2_m4",
            "title": "Packet loss & latency",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Use a layer-by-layer hypothesis and bounded observations before changing a network path.",
            "content": "# Packet loss & latency\n\n## Learning goal\nUnderstand packet loss & latency as part of Networking: network troubleshooting.\n\n## Core concepts\nUse a layer-by-layer hypothesis and bounded observations before changing a network path.\n\n## Topics in this module\n- Packet loss & latency\n- Proxies & load balancing\n- Network incident lab\n\n## Guided practice\nWrite a runbook that distinguishes DNS failure, closed port and slow application response.\n\nFor this topic, focus your notes on **Packet loss & latency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for packet loss & latency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does packet loss & latency solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m4_l2",
            "moduleId": "c2_m4",
            "title": "Proxies & load balancing",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Use a layer-by-layer hypothesis and bounded observations before changing a network path.",
            "content": "# Proxies & load balancing\n\n## Learning goal\nUnderstand proxies & load balancing as part of Networking: network troubleshooting.\n\n## Core concepts\nUse a layer-by-layer hypothesis and bounded observations before changing a network path.\n\n## Topics in this module\n- Packet loss & latency\n- Proxies & load balancing\n- Network incident lab\n\n## Guided practice\nWrite a runbook that distinguishes DNS failure, closed port and slow application response.\n\nFor this topic, focus your notes on **Proxies & load balancing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & load balancing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does proxies & load balancing solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          },
          {
            "id": "c2_m4_l3",
            "moduleId": "c2_m4",
            "title": "Network incident lab",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Use a layer-by-layer hypothesis and bounded observations before changing a network path.",
            "content": "# Network incident lab\n\n## Learning goal\nUnderstand network incident lab as part of Networking: network troubleshooting.\n\n## Core concepts\nUse a layer-by-layer hypothesis and bounded observations before changing a network path.\n\n## Topics in this module\n- Packet loss & latency\n- Proxies & load balancing\n- Network incident lab\n\n## Guided practice\nWrite a runbook that distinguishes DNS failure, closed port and slow application response.\n\nFor this topic, focus your notes on **Network incident lab**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for network incident lab. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does network incident lab solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Networking documentation](https://www.redhat.com/en/topics/networking)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c3",
    "title": "Git & GitHub",
    "description": "Git & GitHub for DevOps engineers: git foundations, collaboration, reliable workflows, github delivery. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Version Control",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Git & GitHub",
      "Version Control",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c3_m1",
        "courseId": "c3",
        "title": "1. Git foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c3_m1_l1",
            "moduleId": "c3_m1",
            "title": "Working tree & index",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Git tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.",
            "content": "# Working tree & index\n\n## Learning goal\nUnderstand working tree & index as part of Git & GitHub: git foundations.\n\n## Core concepts\nGit tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.\n\n## Topics in this module\n- Working tree & index\n- Commits & history\n- Ignore rules\n\n## Guided practice\nCreate a disposable local repository, commit a README and inspect git status and git log.\n\nFor this topic, focus your notes on **Working tree & index**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for working tree & index. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does working tree & index solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m1_l2",
            "moduleId": "c3_m1",
            "title": "Commits & history",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Git tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.",
            "content": "# Commits & history\n\n## Learning goal\nUnderstand commits & history as part of Git & GitHub: git foundations.\n\n## Core concepts\nGit tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.\n\n## Topics in this module\n- Working tree & index\n- Commits & history\n- Ignore rules\n\n## Guided practice\nCreate a disposable local repository, commit a README and inspect git status and git log.\n\nFor this topic, focus your notes on **Commits & history**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for commits & history. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does commits & history solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m1_l3",
            "moduleId": "c3_m1",
            "title": "Ignore rules",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Git tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.",
            "content": "# Ignore rules\n\n## Learning goal\nUnderstand ignore rules as part of Git & GitHub: git foundations.\n\n## Core concepts\nGit tracks snapshots. Staging selects the next commit; ignored files and untracked files are distinct from recorded history.\n\n## Topics in this module\n- Working tree & index\n- Commits & history\n- Ignore rules\n\n## Guided practice\nCreate a disposable local repository, commit a README and inspect git status and git log.\n\nFor this topic, focus your notes on **Ignore rules**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ignore rules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ignore rules solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          }
        ]
      },
      {
        "id": "c3_m2",
        "courseId": "c3",
        "title": "2. Collaboration",
        "order": 2,
        "lessons": [
          {
            "id": "c3_m2_l1",
            "moduleId": "c3_m2",
            "title": "Branches & merges",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.",
            "content": "# Branches & merges\n\n## Learning goal\nUnderstand branches & merges as part of Git & GitHub: collaboration.\n\n## Core concepts\nA branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.\n\n## Topics in this module\n- Branches & merges\n- Remotes & pull requests\n- Conflict resolution\n\n## Guided practice\nCreate two local branches with conflicting README edits, merge deliberately and document the resolution.\n\nFor this topic, focus your notes on **Branches & merges**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for branches & merges. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does branches & merges solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m2_l2",
            "moduleId": "c3_m2",
            "title": "Remotes & pull requests",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.",
            "content": "# Remotes & pull requests\n\n## Learning goal\nUnderstand remotes & pull requests as part of Git & GitHub: collaboration.\n\n## Core concepts\nA branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.\n\n## Topics in this module\n- Branches & merges\n- Remotes & pull requests\n- Conflict resolution\n\n## Guided practice\nCreate two local branches with conflicting README edits, merge deliberately and document the resolution.\n\nFor this topic, focus your notes on **Remotes & pull requests**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for remotes & pull requests. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does remotes & pull requests solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m2_l3",
            "moduleId": "c3_m2",
            "title": "Conflict resolution",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.",
            "content": "# Conflict resolution\n\n## Learning goal\nUnderstand conflict resolution as part of Git & GitHub: collaboration.\n\n## Core concepts\nA branch names a line of work; a pull request provides review around proposed changes. Resolve conflicts by understanding both intended edits.\n\n## Topics in this module\n- Branches & merges\n- Remotes & pull requests\n- Conflict resolution\n\n## Guided practice\nCreate two local branches with conflicting README edits, merge deliberately and document the resolution.\n\nFor this topic, focus your notes on **Conflict resolution**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conflict resolution. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does conflict resolution solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          }
        ]
      },
      {
        "id": "c3_m3",
        "courseId": "c3",
        "title": "3. Reliable workflows",
        "order": 3,
        "lessons": [
          {
            "id": "c3_m3_l1",
            "moduleId": "c3_m3",
            "title": "Revert & restore",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Revert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.",
            "content": "# Revert & restore\n\n## Learning goal\nUnderstand revert & restore as part of Git & GitHub: reliable workflows.\n\n## Core concepts\nRevert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.\n\n## Topics in this module\n- Revert & restore\n- Tags & releases\n- Repository access\n\n## Guided practice\nCompare a revert commit with restoring an uncommitted fixture; record the difference without force-pushing.\n\nFor this topic, focus your notes on **Revert & restore**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for revert & restore. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does revert & restore solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m3_l2",
            "moduleId": "c3_m3",
            "title": "Tags & releases",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Revert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.",
            "content": "# Tags & releases\n\n## Learning goal\nUnderstand tags & releases as part of Git & GitHub: reliable workflows.\n\n## Core concepts\nRevert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.\n\n## Topics in this module\n- Revert & restore\n- Tags & releases\n- Repository access\n\n## Guided practice\nCompare a revert commit with restoring an uncommitted fixture; record the difference without force-pushing.\n\nFor this topic, focus your notes on **Tags & releases**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tags & releases. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does tags & releases solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m3_l3",
            "moduleId": "c3_m3",
            "title": "Repository access",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Revert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.",
            "content": "# Repository access\n\n## Learning goal\nUnderstand repository access as part of Git & GitHub: reliable workflows.\n\n## Core concepts\nRevert records an inverse commit; restore changes files. Understand the scope before rewriting shared history.\n\n## Topics in this module\n- Revert & restore\n- Tags & releases\n- Repository access\n\n## Guided practice\nCompare a revert commit with restoring an uncommitted fixture; record the difference without force-pushing.\n\nFor this topic, focus your notes on **Repository access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for repository access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does repository access solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          }
        ]
      },
      {
        "id": "c3_m4",
        "courseId": "c3",
        "title": "4. GitHub delivery",
        "order": 4,
        "lessons": [
          {
            "id": "c3_m4_l1",
            "moduleId": "c3_m4",
            "title": "Issues & review",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Review, tests and protected branches make collaborative changes traceable. Never commit credentials.",
            "content": "# Issues & review\n\n## Learning goal\nUnderstand issues & review as part of Git & GitHub: github delivery.\n\n## Core concepts\nReview, tests and protected branches make collaborative changes traceable. Never commit credentials.\n\n## Topics in this module\n- Issues & review\n- Branch protection concepts\n- Repository capstone\n\n## Guided practice\nPrepare a small feature branch, review checklist and release notes in a practice repository.\n\nFor this topic, focus your notes on **Issues & review**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for issues & review. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does issues & review solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m4_l2",
            "moduleId": "c3_m4",
            "title": "Branch protection concepts",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Review, tests and protected branches make collaborative changes traceable. Never commit credentials.",
            "content": "# Branch protection concepts\n\n## Learning goal\nUnderstand branch protection concepts as part of Git & GitHub: github delivery.\n\n## Core concepts\nReview, tests and protected branches make collaborative changes traceable. Never commit credentials.\n\n## Topics in this module\n- Issues & review\n- Branch protection concepts\n- Repository capstone\n\n## Guided practice\nPrepare a small feature branch, review checklist and release notes in a practice repository.\n\nFor this topic, focus your notes on **Branch protection concepts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for branch protection concepts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does branch protection concepts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          },
          {
            "id": "c3_m4_l3",
            "moduleId": "c3_m4",
            "title": "Repository capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Review, tests and protected branches make collaborative changes traceable. Never commit credentials.",
            "content": "# Repository capstone\n\n## Learning goal\nUnderstand repository capstone as part of Git & GitHub: github delivery.\n\n## Core concepts\nReview, tests and protected branches make collaborative changes traceable. Never commit credentials.\n\n## Topics in this module\n- Issues & review\n- Branch protection concepts\n- Repository capstone\n\n## Guided practice\nPrepare a small feature branch, review checklist and release notes in a practice repository.\n\nFor this topic, focus your notes on **Repository capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for repository capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does repository capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Git & GitHub documentation](https://docs.github.com/en/get-started)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c4",
    "title": "Shell Scripting",
    "description": "Shell Scripting for DevOps engineers: bash essentials, program structure, defensive automation, operations scripts. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Automation",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Shell Scripting",
      "Automation",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c4_m1",
        "courseId": "c4",
        "title": "1. Bash essentials",
        "order": 1,
        "lessons": [
          {
            "id": "c4_m1_l1",
            "moduleId": "c4_m1",
            "title": "Arguments & quoting",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.",
            "content": "# Arguments & quoting\n\n## Learning goal\nUnderstand arguments & quoting as part of Shell Scripting: bash essentials.\n\n## Core concepts\nQuoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.\n\n## Topics in this module\n- Arguments & quoting\n- Variables & expansion\n- Exit status & pipelines\n\n## Guided practice\nWrite a script that prints each supplied argument without splitting names containing spaces.\n\nFor this topic, focus your notes on **Arguments & quoting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for arguments & quoting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does arguments & quoting solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m1_l2",
            "moduleId": "c4_m1",
            "title": "Variables & expansion",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.",
            "content": "# Variables & expansion\n\n## Learning goal\nUnderstand variables & expansion as part of Shell Scripting: bash essentials.\n\n## Core concepts\nQuoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.\n\n## Topics in this module\n- Arguments & quoting\n- Variables & expansion\n- Exit status & pipelines\n\n## Guided practice\nWrite a script that prints each supplied argument without splitting names containing spaces.\n\nFor this topic, focus your notes on **Variables & expansion**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & expansion. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does variables & expansion solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m1_l3",
            "moduleId": "c4_m1",
            "title": "Exit status & pipelines",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Quoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.",
            "content": "# Exit status & pipelines\n\n## Learning goal\nUnderstand exit status & pipelines as part of Shell Scripting: bash essentials.\n\n## Core concepts\nQuoted expansions preserve argument boundaries. Exit status is a program contract; errexit is not a replacement for deliberate error handling.\n\n## Topics in this module\n- Arguments & quoting\n- Variables & expansion\n- Exit status & pipelines\n\n## Guided practice\nWrite a script that prints each supplied argument without splitting names containing spaces.\n\nFor this topic, focus your notes on **Exit status & pipelines**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for exit status & pipelines. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does exit status & pipelines solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          }
        ]
      },
      {
        "id": "c4_m2",
        "courseId": "c4",
        "title": "2. Program structure",
        "order": 2,
        "lessons": [
          {
            "id": "c4_m2_l1",
            "moduleId": "c4_m2",
            "title": "Conditions & case",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Functions have their own positional parameters. Read input without executing it as code; bound retry loops.",
            "content": "# Conditions & case\n\n## Learning goal\nUnderstand conditions & case as part of Shell Scripting: program structure.\n\n## Core concepts\nFunctions have their own positional parameters. Read input without executing it as code; bound retry loops.\n\n## Topics in this module\n- Conditions & case\n- Functions & scope\n- Loops & input\n\n## Guided practice\nRead a fixture line by line with IFS= read -r and count records, including a final line without a newline.\n\nFor this topic, focus your notes on **Conditions & case**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conditions & case. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does conditions & case solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m2_l2",
            "moduleId": "c4_m2",
            "title": "Functions & scope",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Functions have their own positional parameters. Read input without executing it as code; bound retry loops.",
            "content": "# Functions & scope\n\n## Learning goal\nUnderstand functions & scope as part of Shell Scripting: program structure.\n\n## Core concepts\nFunctions have their own positional parameters. Read input without executing it as code; bound retry loops.\n\n## Topics in this module\n- Conditions & case\n- Functions & scope\n- Loops & input\n\n## Guided practice\nRead a fixture line by line with IFS= read -r and count records, including a final line without a newline.\n\nFor this topic, focus your notes on **Functions & scope**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for functions & scope. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does functions & scope solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m2_l3",
            "moduleId": "c4_m2",
            "title": "Loops & input",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Functions have their own positional parameters. Read input without executing it as code; bound retry loops.",
            "content": "# Loops & input\n\n## Learning goal\nUnderstand loops & input as part of Shell Scripting: program structure.\n\n## Core concepts\nFunctions have their own positional parameters. Read input without executing it as code; bound retry loops.\n\n## Topics in this module\n- Conditions & case\n- Functions & scope\n- Loops & input\n\n## Guided practice\nRead a fixture line by line with IFS= read -r and count records, including a final line without a newline.\n\nFor this topic, focus your notes on **Loops & input**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for loops & input. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does loops & input solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          }
        ]
      },
      {
        "id": "c4_m3",
        "courseId": "c4",
        "title": "3. Defensive automation",
        "order": 3,
        "lessons": [
          {
            "id": "c4_m3_l1",
            "moduleId": "c4_m3",
            "title": "Validation & failure paths",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.",
            "content": "# Validation & failure paths\n\n## Learning goal\nUnderstand validation & failure paths as part of Shell Scripting: defensive automation.\n\n## Core concepts\nAutomation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.\n\n## Topics in this module\n- Validation & failure paths\n- Temporary files & traps\n- Locks & idempotence\n\n## Guided practice\nDesign a report generator with a private output directory and tests for missing arguments and repeat execution.\n\nFor this topic, focus your notes on **Validation & failure paths**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for validation & failure paths. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does validation & failure paths solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m3_l2",
            "moduleId": "c4_m3",
            "title": "Temporary files & traps",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.",
            "content": "# Temporary files & traps\n\n## Learning goal\nUnderstand temporary files & traps as part of Shell Scripting: defensive automation.\n\n## Core concepts\nAutomation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.\n\n## Topics in this module\n- Validation & failure paths\n- Temporary files & traps\n- Locks & idempotence\n\n## Guided practice\nDesign a report generator with a private output directory and tests for missing arguments and repeat execution.\n\nFor this topic, focus your notes on **Temporary files & traps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for temporary files & traps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does temporary files & traps solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m3_l3",
            "moduleId": "c4_m3",
            "title": "Locks & idempotence",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Automation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.",
            "content": "# Locks & idempotence\n\n## Learning goal\nUnderstand locks & idempotence as part of Shell Scripting: defensive automation.\n\n## Core concepts\nAutomation needs controlled inputs, scoped cleanup and a policy for overlapping runs. Traps cannot run after every form of termination.\n\n## Topics in this module\n- Validation & failure paths\n- Temporary files & traps\n- Locks & idempotence\n\n## Guided practice\nDesign a report generator with a private output directory and tests for missing arguments and repeat execution.\n\nFor this topic, focus your notes on **Locks & idempotence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for locks & idempotence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does locks & idempotence solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          }
        ]
      },
      {
        "id": "c4_m4",
        "courseId": "c4",
        "title": "4. Operations scripts",
        "order": 4,
        "lessons": [
          {
            "id": "c4_m4_l1",
            "moduleId": "c4_m4",
            "title": "Health report",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.",
            "content": "# Health report\n\n## Learning goal\nUnderstand health report as part of Shell Scripting: operations scripts.\n\n## Core concepts\nA successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.\n\n## Topics in this module\n- Health report\n- Backup verification\n- Scheduling & diagnostics\n\n## Guided practice\nBuild a read-only system report and document its environment, output and scheduler requirements.\n\nFor this topic, focus your notes on **Health report**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health report. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does health report solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m4_l2",
            "moduleId": "c4_m4",
            "title": "Backup verification",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.",
            "content": "# Backup verification\n\n## Learning goal\nUnderstand backup verification as part of Shell Scripting: operations scripts.\n\n## Core concepts\nA successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.\n\n## Topics in this module\n- Health report\n- Backup verification\n- Scheduling & diagnostics\n\n## Guided practice\nBuild a read-only system report and document its environment, output and scheduler requirements.\n\nFor this topic, focus your notes on **Backup verification**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backup verification. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does backup verification solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          },
          {
            "id": "c4_m4_l3",
            "moduleId": "c4_m4",
            "title": "Scheduling & diagnostics",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.",
            "content": "# Scheduling & diagnostics\n\n## Learning goal\nUnderstand scheduling & diagnostics as part of Shell Scripting: operations scripts.\n\n## Core concepts\nA successful command is not proof of a healthy service or restorable backup. Record checks and relevant exit status.\n\n## Topics in this module\n- Health report\n- Backup verification\n- Scheduling & diagnostics\n\n## Guided practice\nBuild a read-only system report and document its environment, output and scheduler requirements.\n\nFor this topic, focus your notes on **Scheduling & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scheduling & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does scheduling & diagnostics solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Shell Scripting documentation](https://www.gnu.org/software/bash/manual/bash.html)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c5",
    "title": "Python",
    "description": "Python for DevOps engineers: python foundations, files & data, devops integrations, maintainable tooling. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Programming",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Python",
      "Programming",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c5_m1",
        "courseId": "c5",
        "title": "1. Python foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c5_m1_l1",
            "moduleId": "c5_m1",
            "title": "Types & collections",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Explicit data types, small functions and clear exceptions make operational programs easier to reason about.",
            "content": "# Types & collections\n\n## Learning goal\nUnderstand types & collections as part of Python: python foundations.\n\n## Core concepts\nExplicit data types, small functions and clear exceptions make operational programs easier to reason about.\n\n## Topics in this module\n- Types & collections\n- Conditions & loops\n- Functions & modules\n\n## Guided practice\nBuild a function that summarizes a list of service status records and test empty and malformed inputs.\n\nFor this topic, focus your notes on **Types & collections**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for types & collections. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does types & collections solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m1_l2",
            "moduleId": "c5_m1",
            "title": "Conditions & loops",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Explicit data types, small functions and clear exceptions make operational programs easier to reason about.",
            "content": "# Conditions & loops\n\n## Learning goal\nUnderstand conditions & loops as part of Python: python foundations.\n\n## Core concepts\nExplicit data types, small functions and clear exceptions make operational programs easier to reason about.\n\n## Topics in this module\n- Types & collections\n- Conditions & loops\n- Functions & modules\n\n## Guided practice\nBuild a function that summarizes a list of service status records and test empty and malformed inputs.\n\nFor this topic, focus your notes on **Conditions & loops**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for conditions & loops. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does conditions & loops solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m1_l3",
            "moduleId": "c5_m1",
            "title": "Functions & modules",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Explicit data types, small functions and clear exceptions make operational programs easier to reason about.",
            "content": "# Functions & modules\n\n## Learning goal\nUnderstand functions & modules as part of Python: python foundations.\n\n## Core concepts\nExplicit data types, small functions and clear exceptions make operational programs easier to reason about.\n\n## Topics in this module\n- Types & collections\n- Conditions & loops\n- Functions & modules\n\n## Guided practice\nBuild a function that summarizes a list of service status records and test empty and malformed inputs.\n\nFor this topic, focus your notes on **Functions & modules**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for functions & modules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does functions & modules solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          }
        ]
      },
      {
        "id": "c5_m2",
        "courseId": "c5",
        "title": "2. Files & data",
        "order": 2,
        "lessons": [
          {
            "id": "c5_m2_l1",
            "moduleId": "c5_m2",
            "title": "Paths & context managers",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Use structured parsing and close resources reliably. Log context without printing credentials or entire environments.",
            "content": "# Paths & context managers\n\n## Learning goal\nUnderstand paths & context managers as part of Python: files & data.\n\n## Core concepts\nUse structured parsing and close resources reliably. Log context without printing credentials or entire environments.\n\n## Topics in this module\n- Paths & context managers\n- JSON & configuration\n- Exceptions & logging\n\n## Guided practice\nRead a local JSON fixture, validate required fields and write a summary to a new output file.\n\nFor this topic, focus your notes on **Paths & context managers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for paths & context managers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does paths & context managers solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m2_l2",
            "moduleId": "c5_m2",
            "title": "JSON & configuration",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Use structured parsing and close resources reliably. Log context without printing credentials or entire environments.",
            "content": "# JSON & configuration\n\n## Learning goal\nUnderstand json & configuration as part of Python: files & data.\n\n## Core concepts\nUse structured parsing and close resources reliably. Log context without printing credentials or entire environments.\n\n## Topics in this module\n- Paths & context managers\n- JSON & configuration\n- Exceptions & logging\n\n## Guided practice\nRead a local JSON fixture, validate required fields and write a summary to a new output file.\n\nFor this topic, focus your notes on **JSON & configuration**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for json & configuration. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does json & configuration solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m2_l3",
            "moduleId": "c5_m2",
            "title": "Exceptions & logging",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Use structured parsing and close resources reliably. Log context without printing credentials or entire environments.",
            "content": "# Exceptions & logging\n\n## Learning goal\nUnderstand exceptions & logging as part of Python: files & data.\n\n## Core concepts\nUse structured parsing and close resources reliably. Log context without printing credentials or entire environments.\n\n## Topics in this module\n- Paths & context managers\n- JSON & configuration\n- Exceptions & logging\n\n## Guided practice\nRead a local JSON fixture, validate required fields and write a summary to a new output file.\n\nFor this topic, focus your notes on **Exceptions & logging**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for exceptions & logging. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does exceptions & logging solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          }
        ]
      },
      {
        "id": "c5_m3",
        "courseId": "c5",
        "title": "3. DevOps integrations",
        "order": 3,
        "lessons": [
          {
            "id": "c5_m3_l1",
            "moduleId": "c5_m3",
            "title": "HTTP clients & timeouts",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "External calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.",
            "content": "# HTTP clients & timeouts\n\n## Learning goal\nUnderstand http clients & timeouts as part of Python: devops integrations.\n\n## Core concepts\nExternal calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.\n\n## Topics in this module\n- HTTP clients & timeouts\n- Subprocess boundaries\n- Environment & credentials\n\n## Guided practice\nDesign an HTTP health-check function with timeout, failure and invalid-response test cases.\n\nFor this topic, focus your notes on **HTTP clients & timeouts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for http clients & timeouts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does http clients & timeouts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m3_l2",
            "moduleId": "c5_m3",
            "title": "Subprocess boundaries",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "External calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.",
            "content": "# Subprocess boundaries\n\n## Learning goal\nUnderstand subprocess boundaries as part of Python: devops integrations.\n\n## Core concepts\nExternal calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.\n\n## Topics in this module\n- HTTP clients & timeouts\n- Subprocess boundaries\n- Environment & credentials\n\n## Guided practice\nDesign an HTTP health-check function with timeout, failure and invalid-response test cases.\n\nFor this topic, focus your notes on **Subprocess boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for subprocess boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does subprocess boundaries solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m3_l3",
            "moduleId": "c5_m3",
            "title": "Environment & credentials",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "External calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.",
            "content": "# Environment & credentials\n\n## Learning goal\nUnderstand environment & credentials as part of Python: devops integrations.\n\n## Core concepts\nExternal calls need timeouts and status checks. Pass subprocess argument lists instead of constructing untrusted shell commands.\n\n## Topics in this module\n- HTTP clients & timeouts\n- Subprocess boundaries\n- Environment & credentials\n\n## Guided practice\nDesign an HTTP health-check function with timeout, failure and invalid-response test cases.\n\nFor this topic, focus your notes on **Environment & credentials**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment & credentials. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does environment & credentials solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          }
        ]
      },
      {
        "id": "c5_m4",
        "courseId": "c5",
        "title": "4. Maintainable tooling",
        "order": 4,
        "lessons": [
          {
            "id": "c5_m4_l1",
            "moduleId": "c5_m4",
            "title": "Virtual environments",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "An isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.",
            "content": "# Virtual environments\n\n## Learning goal\nUnderstand virtual environments as part of Python: maintainable tooling.\n\n## Core concepts\nAn isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.\n\n## Topics in this module\n- Virtual environments\n- Testing & dependency pins\n- CLI capstone\n\n## Guided practice\nCreate a small argparse CLI with unit tests and a documented virtual-environment setup.\n\nFor this topic, focus your notes on **Virtual environments**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for virtual environments. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does virtual environments solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m4_l2",
            "moduleId": "c5_m4",
            "title": "Testing & dependency pins",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "An isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.",
            "content": "# Testing & dependency pins\n\n## Learning goal\nUnderstand testing & dependency pins as part of Python: maintainable tooling.\n\n## Core concepts\nAn isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.\n\n## Topics in this module\n- Virtual environments\n- Testing & dependency pins\n- CLI capstone\n\n## Guided practice\nCreate a small argparse CLI with unit tests and a documented virtual-environment setup.\n\nFor this topic, focus your notes on **Testing & dependency pins**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for testing & dependency pins. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does testing & dependency pins solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          },
          {
            "id": "c5_m4_l3",
            "moduleId": "c5_m4",
            "title": "CLI capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "An isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.",
            "content": "# CLI capstone\n\n## Learning goal\nUnderstand cli capstone as part of Python: maintainable tooling.\n\n## Core concepts\nAn isolated interpreter and reproducible dependencies help keep automation consistent across developer and CI environments.\n\n## Topics in this module\n- Virtual environments\n- Testing & dependency pins\n- CLI capstone\n\n## Guided practice\nCreate a small argparse CLI with unit tests and a documented virtual-environment setup.\n\nFor this topic, focus your notes on **CLI capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cli capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does cli capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Python documentation](https://docs.python.org/3/tutorial/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c6",
    "title": "CI/CD",
    "description": "CI/CD for DevOps engineers: pipeline foundations, build & test, deployment controls, pipeline operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Delivery",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "CI/CD",
      "Delivery",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c6_m1",
        "courseId": "c6",
        "title": "1. Pipeline foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c6_m1_l1",
            "moduleId": "c6_m1",
            "title": "CI versus delivery",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.",
            "content": "# CI versus delivery\n\n## Learning goal\nUnderstand ci versus delivery as part of CI/CD: pipeline foundations.\n\n## Core concepts\nCI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.\n\n## Topics in this module\n- CI versus delivery\n- Triggers & runners\n- Jobs, steps & artifacts\n\n## Guided practice\nDiagram a pipeline from pull request through tests, artifact publication and a reviewed release.\n\nFor this topic, focus your notes on **CI versus delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ci versus delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ci versus delivery solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m1_l2",
            "moduleId": "c6_m1",
            "title": "Triggers & runners",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.",
            "content": "# Triggers & runners\n\n## Learning goal\nUnderstand triggers & runners as part of CI/CD: pipeline foundations.\n\n## Core concepts\nCI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.\n\n## Topics in this module\n- CI versus delivery\n- Triggers & runners\n- Jobs, steps & artifacts\n\n## Guided practice\nDiagram a pipeline from pull request through tests, artifact publication and a reviewed release.\n\nFor this topic, focus your notes on **Triggers & runners**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for triggers & runners. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does triggers & runners solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m1_l3",
            "moduleId": "c6_m1",
            "title": "Jobs, steps & artifacts",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "CI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.",
            "content": "# Jobs, steps & artifacts\n\n## Learning goal\nUnderstand jobs, steps & artifacts as part of CI/CD: pipeline foundations.\n\n## Core concepts\nCI validates integrated changes. Delivery prepares releasable artifacts; deployment promotes them into an environment.\n\n## Topics in this module\n- CI versus delivery\n- Triggers & runners\n- Jobs, steps & artifacts\n\n## Guided practice\nDiagram a pipeline from pull request through tests, artifact publication and a reviewed release.\n\nFor this topic, focus your notes on **Jobs, steps & artifacts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for jobs, steps & artifacts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does jobs, steps & artifacts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          }
        ]
      },
      {
        "id": "c6_m2",
        "courseId": "c6",
        "title": "2. Build & test",
        "order": 2,
        "lessons": [
          {
            "id": "c6_m2_l1",
            "moduleId": "c6_m2",
            "title": "Dependency caching",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.",
            "content": "# Dependency caching\n\n## Learning goal\nUnderstand dependency caching as part of CI/CD: build & test.\n\n## Core concepts\nCaches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.\n\n## Topics in this module\n- Dependency caching\n- Quality gates\n- Artifact identity\n\n## Guided practice\nWrite a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.\n\nFor this topic, focus your notes on **Dependency caching**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency caching. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dependency caching solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m2_l2",
            "moduleId": "c6_m2",
            "title": "Quality gates",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.",
            "content": "# Quality gates\n\n## Learning goal\nUnderstand quality gates as part of CI/CD: build & test.\n\n## Core concepts\nCaches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.\n\n## Topics in this module\n- Dependency caching\n- Quality gates\n- Artifact identity\n\n## Guided practice\nWrite a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.\n\nFor this topic, focus your notes on **Quality gates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for quality gates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does quality gates solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m2_l3",
            "moduleId": "c6_m2",
            "title": "Artifact identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Caches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.",
            "content": "# Artifact identity\n\n## Learning goal\nUnderstand artifact identity as part of CI/CD: build & test.\n\n## Core concepts\nCaches accelerate builds but are not release artifacts. Identify the exact source and artifact used in a deployment.\n\n## Topics in this module\n- Dependency caching\n- Quality gates\n- Artifact identity\n\n## Guided practice\nWrite a pipeline draft that installs locked dependencies, runs tests and retains a versioned artifact.\n\nFor this topic, focus your notes on **Artifact identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does artifact identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          }
        ]
      },
      {
        "id": "c6_m3",
        "courseId": "c6",
        "title": "3. Deployment controls",
        "order": 3,
        "lessons": [
          {
            "id": "c6_m3_l1",
            "moduleId": "c6_m3",
            "title": "Environments & approvals",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.",
            "content": "# Environments & approvals\n\n## Learning goal\nUnderstand environments & approvals as part of CI/CD: deployment controls.\n\n## Core concepts\nEnvironment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.\n\n## Topics in this module\n- Environments & approvals\n- Secrets & workload identity\n- Rollback strategy\n\n## Guided practice\nDefine a staging-to-production promotion policy and a rollback check for a sample application.\n\nFor this topic, focus your notes on **Environments & approvals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environments & approvals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does environments & approvals solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m3_l2",
            "moduleId": "c6_m3",
            "title": "Secrets & workload identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.",
            "content": "# Secrets & workload identity\n\n## Learning goal\nUnderstand secrets & workload identity as part of CI/CD: deployment controls.\n\n## Core concepts\nEnvironment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.\n\n## Topics in this module\n- Environments & approvals\n- Secrets & workload identity\n- Rollback strategy\n\n## Guided practice\nDefine a staging-to-production promotion policy and a rollback check for a sample application.\n\nFor this topic, focus your notes on **Secrets & workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does secrets & workload identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m3_l3",
            "moduleId": "c6_m3",
            "title": "Rollback strategy",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Environment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.",
            "content": "# Rollback strategy\n\n## Learning goal\nUnderstand rollback strategy as part of CI/CD: deployment controls.\n\n## Core concepts\nEnvironment access and approval controls should match the deployment risk. Prefer short-lived credentials where the platform supports them.\n\n## Topics in this module\n- Environments & approvals\n- Secrets & workload identity\n- Rollback strategy\n\n## Guided practice\nDefine a staging-to-production promotion policy and a rollback check for a sample application.\n\nFor this topic, focus your notes on **Rollback strategy**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback strategy. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does rollback strategy solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          }
        ]
      },
      {
        "id": "c6_m4",
        "courseId": "c6",
        "title": "4. Pipeline operations",
        "order": 4,
        "lessons": [
          {
            "id": "c6_m4_l1",
            "moduleId": "c6_m4",
            "title": "Parallelism & concurrency",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A useful pipeline reports actionable failures and prevents conflicting deployment operations.",
            "content": "# Parallelism & concurrency\n\n## Learning goal\nUnderstand parallelism & concurrency as part of CI/CD: pipeline operations.\n\n## Core concepts\nA useful pipeline reports actionable failures and prevents conflicting deployment operations.\n\n## Topics in this module\n- Parallelism & concurrency\n- Failure diagnostics\n- Delivery capstone\n\n## Guided practice\nSimulate a failed test, failed build and failed health check; document which stage blocks release.\n\nFor this topic, focus your notes on **Parallelism & concurrency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for parallelism & concurrency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does parallelism & concurrency solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m4_l2",
            "moduleId": "c6_m4",
            "title": "Failure diagnostics",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A useful pipeline reports actionable failures and prevents conflicting deployment operations.",
            "content": "# Failure diagnostics\n\n## Learning goal\nUnderstand failure diagnostics as part of CI/CD: pipeline operations.\n\n## Core concepts\nA useful pipeline reports actionable failures and prevents conflicting deployment operations.\n\n## Topics in this module\n- Parallelism & concurrency\n- Failure diagnostics\n- Delivery capstone\n\n## Guided practice\nSimulate a failed test, failed build and failed health check; document which stage blocks release.\n\nFor this topic, focus your notes on **Failure diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does failure diagnostics solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          },
          {
            "id": "c6_m4_l3",
            "moduleId": "c6_m4",
            "title": "Delivery capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A useful pipeline reports actionable failures and prevents conflicting deployment operations.",
            "content": "# Delivery capstone\n\n## Learning goal\nUnderstand delivery capstone as part of CI/CD: pipeline operations.\n\n## Core concepts\nA useful pipeline reports actionable failures and prevents conflicting deployment operations.\n\n## Topics in this module\n- Parallelism & concurrency\n- Failure diagnostics\n- Delivery capstone\n\n## Guided practice\nSimulate a failed test, failed build and failed health check; document which stage blocks release.\n\nFor this topic, focus your notes on **Delivery capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for delivery capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does delivery capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[CI/CD documentation](https://docs.github.com/en/actions)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c7",
    "title": "Docker",
    "description": "Docker for DevOps engineers: container foundations, building images, data & isolation, container operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Containers",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Docker",
      "Containers",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c7_m1",
        "courseId": "c7",
        "title": "1. Container foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c7_m1_l1",
            "moduleId": "c7_m1",
            "title": "Images versus containers",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Images define packaged application content; containers are runtime instances with their own lifecycle.",
            "content": "# Images versus containers\n\n## Learning goal\nUnderstand images versus containers as part of Docker: container foundations.\n\n## Core concepts\nImages define packaged application content; containers are runtime instances with their own lifecycle.\n\n## Topics in this module\n- Images versus containers\n- Runtime lifecycle\n- Ports & logs\n\n## Guided practice\nUse a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.\n\nFor this topic, focus your notes on **Images versus containers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for images versus containers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does images versus containers solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m1_l2",
            "moduleId": "c7_m1",
            "title": "Runtime lifecycle",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Images define packaged application content; containers are runtime instances with their own lifecycle.",
            "content": "# Runtime lifecycle\n\n## Learning goal\nUnderstand runtime lifecycle as part of Docker: container foundations.\n\n## Core concepts\nImages define packaged application content; containers are runtime instances with their own lifecycle.\n\n## Topics in this module\n- Images versus containers\n- Runtime lifecycle\n- Ports & logs\n\n## Guided practice\nUse a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.\n\nFor this topic, focus your notes on **Runtime lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runtime lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does runtime lifecycle solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m1_l3",
            "moduleId": "c7_m1",
            "title": "Ports & logs",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Images define packaged application content; containers are runtime instances with their own lifecycle.",
            "content": "# Ports & logs\n\n## Learning goal\nUnderstand ports & logs as part of Docker: container foundations.\n\n## Core concepts\nImages define packaged application content; containers are runtime instances with their own lifecycle.\n\n## Topics in this module\n- Images versus containers\n- Runtime lifecycle\n- Ports & logs\n\n## Guided practice\nUse a disposable local container to inspect lifecycle, published port and logs, following the official getting-started lab.\n\nFor this topic, focus your notes on **Ports & logs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & logs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ports & logs solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          }
        ]
      },
      {
        "id": "c7_m2",
        "courseId": "c7",
        "title": "2. Building images",
        "order": 2,
        "lessons": [
          {
            "id": "c7_m2_l1",
            "moduleId": "c7_m2",
            "title": "Dockerfile layers",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.",
            "content": "# Dockerfile layers\n\n## Learning goal\nUnderstand dockerfile layers as part of Docker: building images.\n\n## Core concepts\nBuild context determines available input files. Smaller runtime stages can separate build tools from application artifacts.\n\n## Topics in this module\n- Dockerfile layers\n- Build context & ignores\n- Multi-stage builds\n\n## Guided practice\nDraft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.\n\nFor this topic, focus your notes on **Dockerfile layers**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dockerfile layers. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dockerfile layers solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m2_l2",
            "moduleId": "c7_m2",
            "title": "Build context & ignores",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.",
            "content": "# Build context & ignores\n\n## Learning goal\nUnderstand build context & ignores as part of Docker: building images.\n\n## Core concepts\nBuild context determines available input files. Smaller runtime stages can separate build tools from application artifacts.\n\n## Topics in this module\n- Dockerfile layers\n- Build context & ignores\n- Multi-stage builds\n\n## Guided practice\nDraft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.\n\nFor this topic, focus your notes on **Build context & ignores**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for build context & ignores. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does build context & ignores solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m2_l3",
            "moduleId": "c7_m2",
            "title": "Multi-stage builds",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Build context determines available input files. Smaller runtime stages can separate build tools from application artifacts.",
            "content": "# Multi-stage builds\n\n## Learning goal\nUnderstand multi-stage builds as part of Docker: building images.\n\n## Core concepts\nBuild context determines available input files. Smaller runtime stages can separate build tools from application artifacts.\n\n## Topics in this module\n- Dockerfile layers\n- Build context & ignores\n- Multi-stage builds\n\n## Guided practice\nDraft a Dockerfile and .dockerignore for a small application; explain each layer and excluded file.\n\nFor this topic, focus your notes on **Multi-stage builds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for multi-stage builds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does multi-stage builds solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          }
        ]
      },
      {
        "id": "c7_m3",
        "courseId": "c7",
        "title": "3. Data & isolation",
        "order": 3,
        "lessons": [
          {
            "id": "c7_m3_l1",
            "moduleId": "c7_m3",
            "title": "Volumes & bind mounts",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.",
            "content": "# Volumes & bind mounts\n\n## Learning goal\nUnderstand volumes & bind mounts as part of Docker: data & isolation.\n\n## Core concepts\nContainer writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.\n\n## Topics in this module\n- Volumes & bind mounts\n- Container networks\n- Users & resource limits\n\n## Guided practice\nCompare a disposable container with and without a named-volume data path and explain cleanup ownership.\n\nFor this topic, focus your notes on **Volumes & bind mounts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for volumes & bind mounts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does volumes & bind mounts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m3_l2",
            "moduleId": "c7_m3",
            "title": "Container networks",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.",
            "content": "# Container networks\n\n## Learning goal\nUnderstand container networks as part of Docker: data & isolation.\n\n## Core concepts\nContainer writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.\n\n## Topics in this module\n- Volumes & bind mounts\n- Container networks\n- Users & resource limits\n\n## Guided practice\nCompare a disposable container with and without a named-volume data path and explain cleanup ownership.\n\nFor this topic, focus your notes on **Container networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for container networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does container networks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m3_l3",
            "moduleId": "c7_m3",
            "title": "Users & resource limits",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Container writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.",
            "content": "# Users & resource limits\n\n## Learning goal\nUnderstand users & resource limits as part of Docker: data & isolation.\n\n## Core concepts\nContainer writable layers are not a durable-data plan. Choose storage and network boundaries deliberately.\n\n## Topics in this module\n- Volumes & bind mounts\n- Container networks\n- Users & resource limits\n\n## Guided practice\nCompare a disposable container with and without a named-volume data path and explain cleanup ownership.\n\nFor this topic, focus your notes on **Users & resource limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for users & resource limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does users & resource limits solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          }
        ]
      },
      {
        "id": "c7_m4",
        "courseId": "c7",
        "title": "4. Container operations",
        "order": 4,
        "lessons": [
          {
            "id": "c7_m4_l1",
            "moduleId": "c7_m4",
            "title": "Image tags & digests",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A tag can move; a digest identifies content. A running process and application health are different checks.",
            "content": "# Image tags & digests\n\n## Learning goal\nUnderstand image tags & digests as part of Docker: container operations.\n\n## Core concepts\nA tag can move; a digest identifies content. A running process and application health are different checks.\n\n## Topics in this module\n- Image tags & digests\n- Health & debugging\n- Containerization capstone\n\n## Guided practice\nPackage a practice app, record its image identity and verify startup, logs and a clean shutdown.\n\nFor this topic, focus your notes on **Image tags & digests**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for image tags & digests. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does image tags & digests solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m4_l2",
            "moduleId": "c7_m4",
            "title": "Health & debugging",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A tag can move; a digest identifies content. A running process and application health are different checks.",
            "content": "# Health & debugging\n\n## Learning goal\nUnderstand health & debugging as part of Docker: container operations.\n\n## Core concepts\nA tag can move; a digest identifies content. A running process and application health are different checks.\n\n## Topics in this module\n- Image tags & digests\n- Health & debugging\n- Containerization capstone\n\n## Guided practice\nPackage a practice app, record its image identity and verify startup, logs and a clean shutdown.\n\nFor this topic, focus your notes on **Health & debugging**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for health & debugging. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does health & debugging solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          },
          {
            "id": "c7_m4_l3",
            "moduleId": "c7_m4",
            "title": "Containerization capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A tag can move; a digest identifies content. A running process and application health are different checks.",
            "content": "# Containerization capstone\n\n## Learning goal\nUnderstand containerization capstone as part of Docker: container operations.\n\n## Core concepts\nA tag can move; a digest identifies content. A running process and application health are different checks.\n\n## Topics in this module\n- Image tags & digests\n- Health & debugging\n- Containerization capstone\n\n## Guided practice\nPackage a practice app, record its image identity and verify startup, logs and a clean shutdown.\n\nFor this topic, focus your notes on **Containerization capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for containerization capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does containerization capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker documentation](https://docs.docker.com/get-started/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c8",
    "title": "Docker Compose",
    "description": "Docker Compose for DevOps engineers: compose model, connectivity & data, lifecycle & readiness, local platform lab. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Containers",
    "level": "beginner",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Docker Compose",
      "Containers",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c8_m1",
        "courseId": "c8",
        "title": "1. Compose model",
        "order": 1,
        "lessons": [
          {
            "id": "c8_m1_l1",
            "moduleId": "c8_m1",
            "title": "Services & project",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.",
            "content": "# Services & project\n\n## Learning goal\nUnderstand services & project as part of Docker Compose: compose model.\n\n## Core concepts\nCompose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.\n\n## Topics in this module\n- Services & project\n- Compose YAML\n- Environment interpolation\n\n## Guided practice\nDraft a local web-and-database project and inspect its resolved model with docker compose config.\n\nFor this topic, focus your notes on **Services & project**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & project. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does services & project solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m1_l2",
            "moduleId": "c8_m1",
            "title": "Compose YAML",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.",
            "content": "# Compose YAML\n\n## Learning goal\nUnderstand compose yaml as part of Docker Compose: compose model.\n\n## Core concepts\nCompose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.\n\n## Topics in this module\n- Services & project\n- Compose YAML\n- Environment interpolation\n\n## Guided practice\nDraft a local web-and-database project and inspect its resolved model with docker compose config.\n\nFor this topic, focus your notes on **Compose YAML**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose yaml. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does compose yaml solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m1_l3",
            "moduleId": "c8_m1",
            "title": "Environment interpolation",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Compose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.",
            "content": "# Environment interpolation\n\n## Learning goal\nUnderstand environment interpolation as part of Docker Compose: compose model.\n\n## Core concepts\nCompose describes a multi-service application model. Values supplied to configuration interpolation are not automatically a secret store.\n\n## Topics in this module\n- Services & project\n- Compose YAML\n- Environment interpolation\n\n## Guided practice\nDraft a local web-and-database project and inspect its resolved model with docker compose config.\n\nFor this topic, focus your notes on **Environment interpolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment interpolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does environment interpolation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          }
        ]
      },
      {
        "id": "c8_m2",
        "courseId": "c8",
        "title": "2. Connectivity & data",
        "order": 2,
        "lessons": [
          {
            "id": "c8_m2_l1",
            "moduleId": "c8_m2",
            "title": "Service DNS",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.",
            "content": "# Service DNS\n\n## Learning goal\nUnderstand service dns as part of Docker Compose: connectivity & data.\n\n## Core concepts\nServices should connect using the appropriate project network and service name, while durable data lives on a planned volume.\n\n## Topics in this module\n- Service DNS\n- Ports & private networks\n- Named volumes\n\n## Guided practice\nExplain which ports need host publication and which should remain accessible only within the application network.\n\nFor this topic, focus your notes on **Service DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for service dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does service dns solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m2_l2",
            "moduleId": "c8_m2",
            "title": "Ports & private networks",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.",
            "content": "# Ports & private networks\n\n## Learning goal\nUnderstand ports & private networks as part of Docker Compose: connectivity & data.\n\n## Core concepts\nServices should connect using the appropriate project network and service name, while durable data lives on a planned volume.\n\n## Topics in this module\n- Service DNS\n- Ports & private networks\n- Named volumes\n\n## Guided practice\nExplain which ports need host publication and which should remain accessible only within the application network.\n\nFor this topic, focus your notes on **Ports & private networks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ports & private networks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ports & private networks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m2_l3",
            "moduleId": "c8_m2",
            "title": "Named volumes",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Services should connect using the appropriate project network and service name, while durable data lives on a planned volume.",
            "content": "# Named volumes\n\n## Learning goal\nUnderstand named volumes as part of Docker Compose: connectivity & data.\n\n## Core concepts\nServices should connect using the appropriate project network and service name, while durable data lives on a planned volume.\n\n## Topics in this module\n- Service DNS\n- Ports & private networks\n- Named volumes\n\n## Guided practice\nExplain which ports need host publication and which should remain accessible only within the application network.\n\nFor this topic, focus your notes on **Named volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for named volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does named volumes solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          }
        ]
      },
      {
        "id": "c8_m3",
        "courseId": "c8",
        "title": "3. Lifecycle & readiness",
        "order": 3,
        "lessons": [
          {
            "id": "c8_m3_l1",
            "moduleId": "c8_m3",
            "title": "Startup & shutdown",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Startup order does not by itself prove a dependency is ready to serve traffic.",
            "content": "# Startup & shutdown\n\n## Learning goal\nUnderstand startup & shutdown as part of Docker Compose: lifecycle & readiness.\n\n## Core concepts\nStartup order does not by itself prove a dependency is ready to serve traffic.\n\n## Topics in this module\n- Startup & shutdown\n- Healthchecks & dependencies\n- Logs & diagnostics\n\n## Guided practice\nDefine a database healthcheck and explain the application retry policy during startup and restart.\n\nFor this topic, focus your notes on **Startup & shutdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for startup & shutdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does startup & shutdown solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m3_l2",
            "moduleId": "c8_m3",
            "title": "Healthchecks & dependencies",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Startup order does not by itself prove a dependency is ready to serve traffic.",
            "content": "# Healthchecks & dependencies\n\n## Learning goal\nUnderstand healthchecks & dependencies as part of Docker Compose: lifecycle & readiness.\n\n## Core concepts\nStartup order does not by itself prove a dependency is ready to serve traffic.\n\n## Topics in this module\n- Startup & shutdown\n- Healthchecks & dependencies\n- Logs & diagnostics\n\n## Guided practice\nDefine a database healthcheck and explain the application retry policy during startup and restart.\n\nFor this topic, focus your notes on **Healthchecks & dependencies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for healthchecks & dependencies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does healthchecks & dependencies solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m3_l3",
            "moduleId": "c8_m3",
            "title": "Logs & diagnostics",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Startup order does not by itself prove a dependency is ready to serve traffic.",
            "content": "# Logs & diagnostics\n\n## Learning goal\nUnderstand logs & diagnostics as part of Docker Compose: lifecycle & readiness.\n\n## Core concepts\nStartup order does not by itself prove a dependency is ready to serve traffic.\n\n## Topics in this module\n- Startup & shutdown\n- Healthchecks & dependencies\n- Logs & diagnostics\n\n## Guided practice\nDefine a database healthcheck and explain the application retry policy during startup and restart.\n\nFor this topic, focus your notes on **Logs & diagnostics**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for logs & diagnostics. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does logs & diagnostics solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          }
        ]
      },
      {
        "id": "c8_m4",
        "courseId": "c8",
        "title": "4. Local platform lab",
        "order": 4,
        "lessons": [
          {
            "id": "c8_m4_l1",
            "moduleId": "c8_m4",
            "title": "Overrides & profiles",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Separate environment-specific configuration while keeping one understandable application model.",
            "content": "# Overrides & profiles\n\n## Learning goal\nUnderstand overrides & profiles as part of Docker Compose: local platform lab.\n\n## Core concepts\nSeparate environment-specific configuration while keeping one understandable application model.\n\n## Topics in this module\n- Overrides & profiles\n- Resource configuration\n- Compose capstone\n\n## Guided practice\nRun a disposable stack, verify service communication and document teardown separately from optional volume removal.\n\nFor this topic, focus your notes on **Overrides & profiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for overrides & profiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does overrides & profiles solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m4_l2",
            "moduleId": "c8_m4",
            "title": "Resource configuration",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Separate environment-specific configuration while keeping one understandable application model.",
            "content": "# Resource configuration\n\n## Learning goal\nUnderstand resource configuration as part of Docker Compose: local platform lab.\n\n## Core concepts\nSeparate environment-specific configuration while keeping one understandable application model.\n\n## Topics in this module\n- Overrides & profiles\n- Resource configuration\n- Compose capstone\n\n## Guided practice\nRun a disposable stack, verify service communication and document teardown separately from optional volume removal.\n\nFor this topic, focus your notes on **Resource configuration**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for resource configuration. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does resource configuration solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          },
          {
            "id": "c8_m4_l3",
            "moduleId": "c8_m4",
            "title": "Compose capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Separate environment-specific configuration while keeping one understandable application model.",
            "content": "# Compose capstone\n\n## Learning goal\nUnderstand compose capstone as part of Docker Compose: local platform lab.\n\n## Core concepts\nSeparate environment-specific configuration while keeping one understandable application model.\n\n## Topics in this module\n- Overrides & profiles\n- Resource configuration\n- Compose capstone\n\n## Guided practice\nRun a disposable stack, verify service communication and document teardown separately from optional volume removal.\n\nFor this topic, focus your notes on **Compose capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for compose capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does compose capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Docker Compose documentation](https://docs.docker.com/compose/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c9",
    "title": "Kubernetes",
    "description": "Kubernetes for DevOps engineers: cluster model, workloads, application platform, operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Orchestration",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Kubernetes",
      "Orchestration",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c9_m1",
        "courseId": "c9",
        "title": "1. Cluster model",
        "order": 1,
        "lessons": [
          {
            "id": "c9_m1_l1",
            "moduleId": "c9_m1",
            "title": "Control plane & nodes",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.",
            "content": "# Control plane & nodes\n\n## Learning goal\nUnderstand control plane & nodes as part of Kubernetes: cluster model.\n\n## Core concepts\nKubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.\n\n## Topics in this module\n- Control plane & nodes\n- Objects & namespaces\n- kubectl contexts\n\n## Guided practice\nOn a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.\n\nFor this topic, focus your notes on **Control plane & nodes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for control plane & nodes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does control plane & nodes solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m1_l2",
            "moduleId": "c9_m1",
            "title": "Objects & namespaces",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.",
            "content": "# Objects & namespaces\n\n## Learning goal\nUnderstand objects & namespaces as part of Kubernetes: cluster model.\n\n## Core concepts\nKubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.\n\n## Topics in this module\n- Control plane & nodes\n- Objects & namespaces\n- kubectl contexts\n\n## Guided practice\nOn a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.\n\nFor this topic, focus your notes on **Objects & namespaces**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objects & namespaces. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does objects & namespaces solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m1_l3",
            "moduleId": "c9_m1",
            "title": "kubectl contexts",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Kubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.",
            "content": "# kubectl contexts\n\n## Learning goal\nUnderstand kubectl contexts as part of Kubernetes: cluster model.\n\n## Core concepts\nKubernetes reconciles desired objects against cluster state. A context selects the cluster/user/namespace used by kubectl.\n\n## Topics in this module\n- Control plane & nodes\n- Objects & namespaces\n- kubectl contexts\n\n## Guided practice\nOn a local training cluster, verify the current context and inventory nodes and namespaces without touching a workplace cluster.\n\nFor this topic, focus your notes on **kubectl contexts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for kubectl contexts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does kubectl contexts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c9_m2",
        "courseId": "c9",
        "title": "2. Workloads",
        "order": 2,
        "lessons": [
          {
            "id": "c9_m2_l1",
            "moduleId": "c9_m2",
            "title": "Pods & Deployments",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.",
            "content": "# Pods & Deployments\n\n## Learning goal\nUnderstand pods & deployments as part of Kubernetes: workloads.\n\n## Core concepts\nControllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.\n\n## Topics in this module\n- Pods & Deployments\n- Probes & rollout\n- Requests & limits\n\n## Guided practice\nDraft a Deployment with resource requests and probes and explain what happens when one replica is replaced.\n\nFor this topic, focus your notes on **Pods & Deployments**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pods & deployments. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does pods & deployments solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m2_l2",
            "moduleId": "c9_m2",
            "title": "Probes & rollout",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.",
            "content": "# Probes & rollout\n\n## Learning goal\nUnderstand probes & rollout as part of Kubernetes: workloads.\n\n## Core concepts\nControllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.\n\n## Topics in this module\n- Pods & Deployments\n- Probes & rollout\n- Requests & limits\n\n## Guided practice\nDraft a Deployment with resource requests and probes and explain what happens when one replica is replaced.\n\nFor this topic, focus your notes on **Probes & rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for probes & rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does probes & rollout solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m2_l3",
            "moduleId": "c9_m2",
            "title": "Requests & limits",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Controllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.",
            "content": "# Requests & limits\n\n## Learning goal\nUnderstand requests & limits as part of Kubernetes: workloads.\n\n## Core concepts\nControllers manage replaceable Pods. Readiness, liveness and resource declarations serve different purposes.\n\n## Topics in this module\n- Pods & Deployments\n- Probes & rollout\n- Requests & limits\n\n## Guided practice\nDraft a Deployment with resource requests and probes and explain what happens when one replica is replaced.\n\nFor this topic, focus your notes on **Requests & limits**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for requests & limits. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does requests & limits solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c9_m3",
        "courseId": "c9",
        "title": "3. Application platform",
        "order": 3,
        "lessons": [
          {
            "id": "c9_m3_l1",
            "moduleId": "c9_m3",
            "title": "Services & discovery",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.",
            "content": "# Services & discovery\n\n## Learning goal\nUnderstand services & discovery as part of Kubernetes: application platform.\n\n## Core concepts\nStable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.\n\n## Topics in this module\n- Services & discovery\n- Configuration & secrets\n- Persistent volumes\n\n## Guided practice\nTrace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.\n\nFor this topic, focus your notes on **Services & discovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for services & discovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does services & discovery solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m3_l2",
            "moduleId": "c9_m3",
            "title": "Configuration & secrets",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.",
            "content": "# Configuration & secrets\n\n## Learning goal\nUnderstand configuration & secrets as part of Kubernetes: application platform.\n\n## Core concepts\nStable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.\n\n## Topics in this module\n- Services & discovery\n- Configuration & secrets\n- Persistent volumes\n\n## Guided practice\nTrace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.\n\nFor this topic, focus your notes on **Configuration & secrets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration & secrets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does configuration & secrets solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m3_l3",
            "moduleId": "c9_m3",
            "title": "Persistent volumes",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Stable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.",
            "content": "# Persistent volumes\n\n## Learning goal\nUnderstand persistent volumes as part of Kubernetes: application platform.\n\n## Core concepts\nStable discovery, configuration and storage outlive individual Pods through distinct Kubernetes APIs.\n\n## Topics in this module\n- Services & discovery\n- Configuration & secrets\n- Persistent volumes\n\n## Guided practice\nTrace traffic from a Service to selected Pods and describe how the app gets configuration and durable data.\n\nFor this topic, focus your notes on **Persistent volumes**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for persistent volumes. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does persistent volumes solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c9_m4",
        "courseId": "c9",
        "title": "4. Operations",
        "order": 4,
        "lessons": [
          {
            "id": "c9_m4_l1",
            "moduleId": "c9_m4",
            "title": "RBAC & policies",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Troubleshoot desired state, scheduling, image startup, probes and service selection in order.",
            "content": "# RBAC & policies\n\n## Learning goal\nUnderstand rbac & policies as part of Kubernetes: operations.\n\n## Core concepts\nTroubleshoot desired state, scheduling, image startup, probes and service selection in order.\n\n## Topics in this module\n- RBAC & policies\n- Events & troubleshooting\n- Cluster application capstone\n\n## Guided practice\nDeploy a small local app and collect rollout status, events, logs and a tested rollback plan.\n\nFor this topic, focus your notes on **RBAC & policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rbac & policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does rbac & policies solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m4_l2",
            "moduleId": "c9_m4",
            "title": "Events & troubleshooting",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Troubleshoot desired state, scheduling, image startup, probes and service selection in order.",
            "content": "# Events & troubleshooting\n\n## Learning goal\nUnderstand events & troubleshooting as part of Kubernetes: operations.\n\n## Core concepts\nTroubleshoot desired state, scheduling, image startup, probes and service selection in order.\n\n## Topics in this module\n- RBAC & policies\n- Events & troubleshooting\n- Cluster application capstone\n\n## Guided practice\nDeploy a small local app and collect rollout status, events, logs and a tested rollback plan.\n\nFor this topic, focus your notes on **Events & troubleshooting**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for events & troubleshooting. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does events & troubleshooting solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          },
          {
            "id": "c9_m4_l3",
            "moduleId": "c9_m4",
            "title": "Cluster application capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Troubleshoot desired state, scheduling, image startup, probes and service selection in order.",
            "content": "# Cluster application capstone\n\n## Learning goal\nUnderstand cluster application capstone as part of Kubernetes: operations.\n\n## Core concepts\nTroubleshoot desired state, scheduling, image startup, probes and service selection in order.\n\n## Topics in this module\n- RBAC & policies\n- Events & troubleshooting\n- Cluster application capstone\n\n## Guided practice\nDeploy a small local app and collect rollout status, events, logs and a tested rollback plan.\n\nFor this topic, focus your notes on **Cluster application capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cluster application capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does cluster application capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Kubernetes documentation](https://kubernetes.io/docs/concepts/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c10",
    "title": "Helm",
    "description": "Helm for DevOps engineers: chart foundations, authoring charts, validation & upgrades, delivery patterns. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Orchestration",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Helm",
      "Orchestration",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c10_m1",
        "courseId": "c10",
        "title": "1. Chart foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c10_m1_l1",
            "moduleId": "c10_m1",
            "title": "Chart layout",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A chart packages templates and defaults; a release is an installed instance with its own values and history.",
            "content": "# Chart layout\n\n## Learning goal\nUnderstand chart layout as part of Helm: chart foundations.\n\n## Core concepts\nA chart packages templates and defaults; a release is an installed instance with its own values and history.\n\n## Topics in this module\n- Chart layout\n- Values & templates\n- Release lifecycle\n\n## Guided practice\nInspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.\n\nFor this topic, focus your notes on **Chart layout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart layout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does chart layout solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m1_l2",
            "moduleId": "c10_m1",
            "title": "Values & templates",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A chart packages templates and defaults; a release is an installed instance with its own values and history.",
            "content": "# Values & templates\n\n## Learning goal\nUnderstand values & templates as part of Helm: chart foundations.\n\n## Core concepts\nA chart packages templates and defaults; a release is an installed instance with its own values and history.\n\n## Topics in this module\n- Chart layout\n- Values & templates\n- Release lifecycle\n\n## Guided practice\nInspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.\n\nFor this topic, focus your notes on **Values & templates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values & templates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does values & templates solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m1_l3",
            "moduleId": "c10_m1",
            "title": "Release lifecycle",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A chart packages templates and defaults; a release is an installed instance with its own values and history.",
            "content": "# Release lifecycle\n\n## Learning goal\nUnderstand release lifecycle as part of Helm: chart foundations.\n\n## Core concepts\nA chart packages templates and defaults; a release is an installed instance with its own values and history.\n\n## Topics in this module\n- Chart layout\n- Values & templates\n- Release lifecycle\n\n## Guided practice\nInspect a small chart and identify Chart.yaml, values.yaml and generated Kubernetes manifests.\n\nFor this topic, focus your notes on **Release lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for release lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does release lifecycle solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          }
        ]
      },
      {
        "id": "c10_m2",
        "courseId": "c10",
        "title": "2. Authoring charts",
        "order": 2,
        "lessons": [
          {
            "id": "c10_m2_l1",
            "moduleId": "c10_m2",
            "title": "Template functions",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.",
            "content": "# Template functions\n\n## Learning goal\nUnderstand template functions as part of Helm: authoring charts.\n\n## Core concepts\nReusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.\n\n## Topics in this module\n- Template functions\n- Helpers & labels\n- Values schema\n\n## Guided practice\nCreate a service-name helper and a documented values file for a practice chart.\n\nFor this topic, focus your notes on **Template functions**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for template functions. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does template functions solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m2_l2",
            "moduleId": "c10_m2",
            "title": "Helpers & labels",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.",
            "content": "# Helpers & labels\n\n## Learning goal\nUnderstand helpers & labels as part of Helm: authoring charts.\n\n## Core concepts\nReusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.\n\n## Topics in this module\n- Template functions\n- Helpers & labels\n- Values schema\n\n## Guided practice\nCreate a service-name helper and a documented values file for a practice chart.\n\nFor this topic, focus your notes on **Helpers & labels**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for helpers & labels. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does helpers & labels solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m2_l3",
            "moduleId": "c10_m2",
            "title": "Values schema",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Reusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.",
            "content": "# Values schema\n\n## Learning goal\nUnderstand values schema as part of Helm: authoring charts.\n\n## Core concepts\nReusable templates need consistent labels and clear configurable inputs rather than hidden environment-specific assumptions.\n\n## Topics in this module\n- Template functions\n- Helpers & labels\n- Values schema\n\n## Guided practice\nCreate a service-name helper and a documented values file for a practice chart.\n\nFor this topic, focus your notes on **Values schema**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for values schema. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does values schema solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          }
        ]
      },
      {
        "id": "c10_m3",
        "courseId": "c10",
        "title": "3. Validation & upgrades",
        "order": 3,
        "lessons": [
          {
            "id": "c10_m3_l1",
            "moduleId": "c10_m3",
            "title": "Lint & render",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.",
            "content": "# Lint & render\n\n## Learning goal\nUnderstand lint & render as part of Helm: validation & upgrades.\n\n## Core concepts\nRendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.\n\n## Topics in this module\n- Lint & render\n- Diff review & hooks\n- Rollback limitations\n\n## Guided practice\nUse helm lint and helm template on a local chart; review output before any install.\n\nFor this topic, focus your notes on **Lint & render**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for lint & render. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does lint & render solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m3_l2",
            "moduleId": "c10_m3",
            "title": "Diff review & hooks",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.",
            "content": "# Diff review & hooks\n\n## Learning goal\nUnderstand diff review & hooks as part of Helm: validation & upgrades.\n\n## Core concepts\nRendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.\n\n## Topics in this module\n- Lint & render\n- Diff review & hooks\n- Rollback limitations\n\n## Guided practice\nUse helm lint and helm template on a local chart; review output before any install.\n\nFor this topic, focus your notes on **Diff review & hooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for diff review & hooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does diff review & hooks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m3_l3",
            "moduleId": "c10_m3",
            "title": "Rollback limitations",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Rendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.",
            "content": "# Rollback limitations\n\n## Learning goal\nUnderstand rollback limitations as part of Helm: validation & upgrades.\n\n## Core concepts\nRendered manifests and actual API compatibility must be reviewed before changing a release. Hooks can have side effects beyond ordinary resources.\n\n## Topics in this module\n- Lint & render\n- Diff review & hooks\n- Rollback limitations\n\n## Guided practice\nUse helm lint and helm template on a local chart; review output before any install.\n\nFor this topic, focus your notes on **Rollback limitations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rollback limitations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does rollback limitations solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          }
        ]
      },
      {
        "id": "c10_m4",
        "courseId": "c10",
        "title": "4. Delivery patterns",
        "order": 4,
        "lessons": [
          {
            "id": "c10_m4_l1",
            "moduleId": "c10_m4",
            "title": "Dependencies & repositories",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Pin dependencies and separate environment values while recording chart and image identity.",
            "content": "# Dependencies & repositories\n\n## Learning goal\nUnderstand dependencies & repositories as part of Helm: delivery patterns.\n\n## Core concepts\nPin dependencies and separate environment values while recording chart and image identity.\n\n## Topics in this module\n- Dependencies & repositories\n- Environment values\n- Chart capstone\n\n## Guided practice\nPackage a chart for the local training app and document a values change, upgrade check and recovery plan.\n\nFor this topic, focus your notes on **Dependencies & repositories**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & repositories. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dependencies & repositories solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m4_l2",
            "moduleId": "c10_m4",
            "title": "Environment values",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Pin dependencies and separate environment values while recording chart and image identity.",
            "content": "# Environment values\n\n## Learning goal\nUnderstand environment values as part of Helm: delivery patterns.\n\n## Core concepts\nPin dependencies and separate environment values while recording chart and image identity.\n\n## Topics in this module\n- Dependencies & repositories\n- Environment values\n- Chart capstone\n\n## Guided practice\nPackage a chart for the local training app and document a values change, upgrade check and recovery plan.\n\nFor this topic, focus your notes on **Environment values**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment values. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does environment values solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          },
          {
            "id": "c10_m4_l3",
            "moduleId": "c10_m4",
            "title": "Chart capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Pin dependencies and separate environment values while recording chart and image identity.",
            "content": "# Chart capstone\n\n## Learning goal\nUnderstand chart capstone as part of Helm: delivery patterns.\n\n## Core concepts\nPin dependencies and separate environment values while recording chart and image identity.\n\n## Topics in this module\n- Dependencies & repositories\n- Environment values\n- Chart capstone\n\n## Guided practice\nPackage a chart for the local training app and document a values change, upgrade check and recovery plan.\n\nFor this topic, focus your notes on **Chart capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for chart capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does chart capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Helm documentation](https://helm.sh/docs/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c11",
    "title": "Cloud (AWS)",
    "description": "Cloud (AWS) for DevOps engineers: aws foundations, compute & networking, data & access, operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Cloud",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Cloud (AWS)",
      "Cloud",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c11_m1",
        "courseId": "c11",
        "title": "1. AWS foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c11_m1_l1",
            "moduleId": "c11_m1",
            "title": "Regions & Availability Zones",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.",
            "content": "# Regions & Availability Zones\n\n## Learning goal\nUnderstand regions & availability zones as part of Cloud (AWS): aws foundations.\n\n## Core concepts\nCloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.\n\n## Topics in this module\n- Regions & Availability Zones\n- IAM identities & roles\n- Billing & budgets\n\n## Guided practice\nDraw a sandbox account boundary and a budget/cleanup plan before provisioning resources.\n\nFor this topic, focus your notes on **Regions & Availability Zones**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regions & availability zones. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does regions & availability zones solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m1_l2",
            "moduleId": "c11_m1",
            "title": "IAM identities & roles",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.",
            "content": "# IAM identities & roles\n\n## Learning goal\nUnderstand iam identities & roles as part of Cloud (AWS): aws foundations.\n\n## Core concepts\nCloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.\n\n## Topics in this module\n- Regions & Availability Zones\n- IAM identities & roles\n- Billing & budgets\n\n## Guided practice\nDraw a sandbox account boundary and a budget/cleanup plan before provisioning resources.\n\nFor this topic, focus your notes on **IAM identities & roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for iam identities & roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does iam identities & roles solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m1_l3",
            "moduleId": "c11_m1",
            "title": "Billing & budgets",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Cloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.",
            "content": "# Billing & budgets\n\n## Learning goal\nUnderstand billing & budgets as part of Cloud (AWS): aws foundations.\n\n## Core concepts\nCloud design combines identity, network placement and resource lifecycle. Pricing and service capabilities must be checked for the chosen region.\n\n## Topics in this module\n- Regions & Availability Zones\n- IAM identities & roles\n- Billing & budgets\n\n## Guided practice\nDraw a sandbox account boundary and a budget/cleanup plan before provisioning resources.\n\nFor this topic, focus your notes on **Billing & budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for billing & budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does billing & budgets solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          }
        ]
      },
      {
        "id": "c11_m2",
        "courseId": "c11",
        "title": "2. Compute & networking",
        "order": 2,
        "lessons": [
          {
            "id": "c11_m2_l1",
            "moduleId": "c11_m2",
            "title": "EC2 & security groups",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.",
            "content": "# EC2 & security groups\n\n## Learning goal\nUnderstand ec2 & security groups as part of Cloud (AWS): compute & networking.\n\n## Core concepts\nRouting, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.\n\n## Topics in this module\n- EC2 & security groups\n- VPC subnets & routing\n- Load balancing & DNS\n\n## Guided practice\nDesign a VPC diagram showing public ingress and a private application/data path.\n\nFor this topic, focus your notes on **EC2 & security groups**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ec2 & security groups. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does ec2 & security groups solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m2_l2",
            "moduleId": "c11_m2",
            "title": "VPC subnets & routing",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.",
            "content": "# VPC subnets & routing\n\n## Learning goal\nUnderstand vpc subnets & routing as part of Cloud (AWS): compute & networking.\n\n## Core concepts\nRouting, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.\n\n## Topics in this module\n- EC2 & security groups\n- VPC subnets & routing\n- Load balancing & DNS\n\n## Guided practice\nDesign a VPC diagram showing public ingress and a private application/data path.\n\nFor this topic, focus your notes on **VPC subnets & routing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vpc subnets & routing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does vpc subnets & routing solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m2_l3",
            "moduleId": "c11_m2",
            "title": "Load balancing & DNS",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Routing, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.",
            "content": "# Load balancing & DNS\n\n## Learning goal\nUnderstand load balancing & dns as part of Cloud (AWS): compute & networking.\n\n## Core concepts\nRouting, security groups and listeners play different roles in reaching a service. Avoid public exposure of unnecessary management/data ports.\n\n## Topics in this module\n- EC2 & security groups\n- VPC subnets & routing\n- Load balancing & DNS\n\n## Guided practice\nDesign a VPC diagram showing public ingress and a private application/data path.\n\nFor this topic, focus your notes on **Load balancing & DNS**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load balancing & dns. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does load balancing & dns solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          }
        ]
      },
      {
        "id": "c11_m3",
        "courseId": "c11",
        "title": "3. Data & access",
        "order": 3,
        "lessons": [
          {
            "id": "c11_m3_l1",
            "moduleId": "c11_m3",
            "title": "S3 object storage",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Choose storage by access and durability needs, and scope identities to required actions.",
            "content": "# S3 object storage\n\n## Learning goal\nUnderstand s3 object storage as part of Cloud (AWS): data & access.\n\n## Core concepts\nChoose storage by access and durability needs, and scope identities to required actions.\n\n## Topics in this module\n- S3 object storage\n- Database fundamentals\n- Secrets & short-lived access\n\n## Guided practice\nWrite a least-privilege access description for an app that reads one approved object prefix.\n\nFor this topic, focus your notes on **S3 object storage**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for s3 object storage. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does s3 object storage solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m3_l2",
            "moduleId": "c11_m3",
            "title": "Database fundamentals",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Choose storage by access and durability needs, and scope identities to required actions.",
            "content": "# Database fundamentals\n\n## Learning goal\nUnderstand database fundamentals as part of Cloud (AWS): data & access.\n\n## Core concepts\nChoose storage by access and durability needs, and scope identities to required actions.\n\n## Topics in this module\n- S3 object storage\n- Database fundamentals\n- Secrets & short-lived access\n\n## Guided practice\nWrite a least-privilege access description for an app that reads one approved object prefix.\n\nFor this topic, focus your notes on **Database fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for database fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does database fundamentals solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m3_l3",
            "moduleId": "c11_m3",
            "title": "Secrets & short-lived access",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Choose storage by access and durability needs, and scope identities to required actions.",
            "content": "# Secrets & short-lived access\n\n## Learning goal\nUnderstand secrets & short-lived access as part of Cloud (AWS): data & access.\n\n## Core concepts\nChoose storage by access and durability needs, and scope identities to required actions.\n\n## Topics in this module\n- S3 object storage\n- Database fundamentals\n- Secrets & short-lived access\n\n## Guided practice\nWrite a least-privilege access description for an app that reads one approved object prefix.\n\nFor this topic, focus your notes on **Secrets & short-lived access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & short-lived access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does secrets & short-lived access solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          }
        ]
      },
      {
        "id": "c11_m4",
        "courseId": "c11",
        "title": "4. Operations",
        "order": 4,
        "lessons": [
          {
            "id": "c11_m4_l1",
            "moduleId": "c11_m4",
            "title": "CloudWatch & audit trails",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.",
            "content": "# CloudWatch & audit trails\n\n## Learning goal\nUnderstand cloudwatch & audit trails as part of Cloud (AWS): operations.\n\n## Core concepts\nMonitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.\n\n## Topics in this module\n- CloudWatch & audit trails\n- Availability & recovery\n- AWS architecture capstone\n\n## Guided practice\nProduce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.\n\nFor this topic, focus your notes on **CloudWatch & audit trails**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for cloudwatch & audit trails. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does cloudwatch & audit trails solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m4_l2",
            "moduleId": "c11_m4",
            "title": "Availability & recovery",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.",
            "content": "# Availability & recovery\n\n## Learning goal\nUnderstand availability & recovery as part of Cloud (AWS): operations.\n\n## Core concepts\nMonitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.\n\n## Topics in this module\n- CloudWatch & audit trails\n- Availability & recovery\n- AWS architecture capstone\n\n## Guided practice\nProduce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.\n\nFor this topic, focus your notes on **Availability & recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for availability & recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does availability & recovery solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          },
          {
            "id": "c11_m4_l3",
            "moduleId": "c11_m4",
            "title": "AWS architecture capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Monitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.",
            "content": "# AWS architecture capstone\n\n## Learning goal\nUnderstand aws architecture capstone as part of Cloud (AWS): operations.\n\n## Core concepts\nMonitoring, audit evidence, backup and recovery have distinct requirements. A resource that exists is not necessarily an available application.\n\n## Topics in this module\n- CloudWatch & audit trails\n- Availability & recovery\n- AWS architecture capstone\n\n## Guided practice\nProduce a deployment architecture with identity, metrics, backup validation and an explicit cost/teardown checklist.\n\nFor this topic, focus your notes on **AWS architecture capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for aws architecture capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does aws architecture capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Cloud (AWS) documentation](https://docs.aws.amazon.com/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c12",
    "title": "Terraform",
    "description": "Terraform for DevOps engineers: terraform model, state & collaboration, reusable infrastructure, operational workflow. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Infrastructure as Code",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Terraform",
      "Infrastructure as Code",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c12_m1",
        "courseId": "c12",
        "title": "1. Terraform model",
        "order": 1,
        "lessons": [
          {
            "id": "c12_m1_l1",
            "moduleId": "c12_m1",
            "title": "Providers & resources",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.",
            "content": "# Providers & resources\n\n## Learning goal\nUnderstand providers & resources as part of Terraform: terraform model.\n\n## Core concepts\nTerraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.\n\n## Topics in this module\n- Providers & resources\n- Variables & outputs\n- Plan and apply\n\n## Guided practice\nDraft a small configuration and explain each resource, input and output without provisioning cloud services.\n\nFor this topic, focus your notes on **Providers & resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for providers & resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does providers & resources solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m1_l2",
            "moduleId": "c12_m1",
            "title": "Variables & outputs",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.",
            "content": "# Variables & outputs\n\n## Learning goal\nUnderstand variables & outputs as part of Terraform: terraform model.\n\n## Core concepts\nTerraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.\n\n## Topics in this module\n- Providers & resources\n- Variables & outputs\n- Plan and apply\n\n## Guided practice\nDraft a small configuration and explain each resource, input and output without provisioning cloud services.\n\nFor this topic, focus your notes on **Variables & outputs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & outputs. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does variables & outputs solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m1_l3",
            "moduleId": "c12_m1",
            "title": "Plan and apply",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Terraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.",
            "content": "# Plan and apply\n\n## Learning goal\nUnderstand plan and apply as part of Terraform: terraform model.\n\n## Core concepts\nTerraform describes infrastructure through provider-backed resources. A reviewed plan is a proposal for changes, not an automatic approval to apply it.\n\n## Topics in this module\n- Providers & resources\n- Variables & outputs\n- Plan and apply\n\n## Guided practice\nDraft a small configuration and explain each resource, input and output without provisioning cloud services.\n\nFor this topic, focus your notes on **Plan and apply**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan and apply. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does plan and apply solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          }
        ]
      },
      {
        "id": "c12_m2",
        "courseId": "c12",
        "title": "2. State & collaboration",
        "order": 2,
        "lessons": [
          {
            "id": "c12_m2_l1",
            "moduleId": "c12_m2",
            "title": "State identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.",
            "content": "# State identity\n\n## Learning goal\nUnderstand state identity as part of Terraform: state & collaboration.\n\n## Core concepts\nState maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.\n\n## Topics in this module\n- State identity\n- Backends & locking\n- Sensitive data handling\n\n## Guided practice\nDocument who can read/write the practice state and how concurrent changes are prevented.\n\nFor this topic, focus your notes on **State identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for state identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does state identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m2_l2",
            "moduleId": "c12_m2",
            "title": "Backends & locking",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.",
            "content": "# Backends & locking\n\n## Learning goal\nUnderstand backends & locking as part of Terraform: state & collaboration.\n\n## Core concepts\nState maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.\n\n## Topics in this module\n- State identity\n- Backends & locking\n- Sensitive data handling\n\n## Guided practice\nDocument who can read/write the practice state and how concurrent changes are prevented.\n\nFor this topic, focus your notes on **Backends & locking**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for backends & locking. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does backends & locking solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m2_l3",
            "moduleId": "c12_m2",
            "title": "Sensitive data handling",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "State maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.",
            "content": "# Sensitive data handling\n\n## Learning goal\nUnderstand sensitive data handling as part of Terraform: state & collaboration.\n\n## Core concepts\nState maps configuration addresses to managed objects and can contain sensitive values. Backend and locking behavior need explicit planning.\n\n## Topics in this module\n- State identity\n- Backends & locking\n- Sensitive data handling\n\n## Guided practice\nDocument who can read/write the practice state and how concurrent changes are prevented.\n\nFor this topic, focus your notes on **Sensitive data handling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data handling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sensitive data handling solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          }
        ]
      },
      {
        "id": "c12_m3",
        "courseId": "c12",
        "title": "3. Reusable infrastructure",
        "order": 3,
        "lessons": [
          {
            "id": "c12_m3_l1",
            "moduleId": "c12_m3",
            "title": "Modules & version pins",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.",
            "content": "# Modules & version pins\n\n## Learning goal\nUnderstand modules & version pins as part of Terraform: reusable infrastructure.\n\n## Core concepts\nModule interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.\n\n## Topics in this module\n- Modules & version pins\n- Dependencies & lifecycle\n- Imports & moved resources\n\n## Guided practice\nDesign a reusable module interface and identify which input changes may require replacement.\n\nFor this topic, focus your notes on **Modules & version pins**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & version pins. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does modules & version pins solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m3_l2",
            "moduleId": "c12_m3",
            "title": "Dependencies & lifecycle",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.",
            "content": "# Dependencies & lifecycle\n\n## Learning goal\nUnderstand dependencies & lifecycle as part of Terraform: reusable infrastructure.\n\n## Core concepts\nModule interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.\n\n## Topics in this module\n- Modules & version pins\n- Dependencies & lifecycle\n- Imports & moved resources\n\n## Guided practice\nDesign a reusable module interface and identify which input changes may require replacement.\n\nFor this topic, focus your notes on **Dependencies & lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependencies & lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dependencies & lifecycle solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m3_l3",
            "moduleId": "c12_m3",
            "title": "Imports & moved resources",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Module interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.",
            "content": "# Imports & moved resources\n\n## Learning goal\nUnderstand imports & moved resources as part of Terraform: reusable infrastructure.\n\n## Core concepts\nModule interfaces and stable resource addresses help reduce accidental replacement. Read a plan before deciding how a refactor should migrate state.\n\n## Topics in this module\n- Modules & version pins\n- Dependencies & lifecycle\n- Imports & moved resources\n\n## Guided practice\nDesign a reusable module interface and identify which input changes may require replacement.\n\nFor this topic, focus your notes on **Imports & moved resources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for imports & moved resources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does imports & moved resources solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          }
        ]
      },
      {
        "id": "c12_m4",
        "courseId": "c12",
        "title": "4. Operational workflow",
        "order": 4,
        "lessons": [
          {
            "id": "c12_m4_l1",
            "moduleId": "c12_m4",
            "title": "Formatting & validation",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.",
            "content": "# Formatting & validation\n\n## Learning goal\nUnderstand formatting & validation as part of Terraform: operational workflow.\n\n## Core concepts\nValidate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.\n\n## Topics in this module\n- Formatting & validation\n- Plan review in CI\n- Infrastructure capstone\n\n## Guided practice\nCreate a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.\n\nFor this topic, focus your notes on **Formatting & validation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for formatting & validation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does formatting & validation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m4_l2",
            "moduleId": "c12_m4",
            "title": "Plan review in CI",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.",
            "content": "# Plan review in CI\n\n## Learning goal\nUnderstand plan review in ci as part of Terraform: operational workflow.\n\n## Core concepts\nValidate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.\n\n## Topics in this module\n- Formatting & validation\n- Plan review in CI\n- Infrastructure capstone\n\n## Guided practice\nCreate a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.\n\nFor this topic, focus your notes on **Plan review in CI**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for plan review in ci. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does plan review in ci solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          },
          {
            "id": "c12_m4_l3",
            "moduleId": "c12_m4",
            "title": "Infrastructure capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Validate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.",
            "content": "# Infrastructure capstone\n\n## Learning goal\nUnderstand infrastructure capstone as part of Terraform: operational workflow.\n\n## Core concepts\nValidate syntax, review provider-specific effects and protect apply permissions. Destroy is a deliberate lifecycle action.\n\n## Topics in this module\n- Formatting & validation\n- Plan review in CI\n- Infrastructure capstone\n\n## Guided practice\nCreate a fmt/validate/plan review workflow with separate approval and an ownership-aware cleanup policy.\n\nFor this topic, focus your notes on **Infrastructure capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for infrastructure capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does infrastructure capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Terraform documentation](https://developer.hashicorp.com/terraform/intro)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c13",
    "title": "Ansible",
    "description": "Ansible for DevOps engineers: ansible foundations, configuration patterns, reusable automation, operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Configuration Management",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Ansible",
      "Configuration Management",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c13_m1",
        "courseId": "c13",
        "title": "1. Ansible foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c13_m1_l1",
            "moduleId": "c13_m1",
            "title": "Inventory & connection",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.",
            "content": "# Inventory & connection\n\n## Learning goal\nUnderstand inventory & connection as part of Ansible: ansible foundations.\n\n## Core concepts\nAnsible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.\n\n## Topics in this module\n- Inventory & connection\n- Modules & facts\n- Playbooks & tasks\n\n## Guided practice\nCreate a lab-only inventory and inspect how a play selects its hosts.\n\nFor this topic, focus your notes on **Inventory & connection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for inventory & connection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does inventory & connection solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m1_l2",
            "moduleId": "c13_m1",
            "title": "Modules & facts",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.",
            "content": "# Modules & facts\n\n## Learning goal\nUnderstand modules & facts as part of Ansible: ansible foundations.\n\n## Core concepts\nAnsible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.\n\n## Topics in this module\n- Inventory & connection\n- Modules & facts\n- Playbooks & tasks\n\n## Guided practice\nCreate a lab-only inventory and inspect how a play selects its hosts.\n\nFor this topic, focus your notes on **Modules & facts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for modules & facts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does modules & facts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m1_l3",
            "moduleId": "c13_m1",
            "title": "Playbooks & tasks",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Ansible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.",
            "content": "# Playbooks & tasks\n\n## Learning goal\nUnderstand playbooks & tasks as part of Ansible: ansible foundations.\n\n## Core concepts\nAnsible applies tasks to selected inventory hosts. Confirm target scope and connection identity before making changes.\n\n## Topics in this module\n- Inventory & connection\n- Modules & facts\n- Playbooks & tasks\n\n## Guided practice\nCreate a lab-only inventory and inspect how a play selects its hosts.\n\nFor this topic, focus your notes on **Playbooks & tasks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for playbooks & tasks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does playbooks & tasks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          }
        ]
      },
      {
        "id": "c13_m2",
        "courseId": "c13",
        "title": "2. Configuration patterns",
        "order": 2,
        "lessons": [
          {
            "id": "c13_m2_l1",
            "moduleId": "c13_m2",
            "title": "Variables & precedence",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.",
            "content": "# Variables & precedence\n\n## Learning goal\nUnderstand variables & precedence as part of Ansible: configuration patterns.\n\n## Core concepts\nUse modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.\n\n## Topics in this module\n- Variables & precedence\n- Templates & files\n- Handlers & notifications\n\n## Guided practice\nDraft a config template and a notified handler for a disposable sample service.\n\nFor this topic, focus your notes on **Variables & precedence**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for variables & precedence. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does variables & precedence solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m2_l2",
            "moduleId": "c13_m2",
            "title": "Templates & files",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.",
            "content": "# Templates & files\n\n## Learning goal\nUnderstand templates & files as part of Ansible: configuration patterns.\n\n## Core concepts\nUse modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.\n\n## Topics in this module\n- Variables & precedence\n- Templates & files\n- Handlers & notifications\n\n## Guided practice\nDraft a config template and a notified handler for a disposable sample service.\n\nFor this topic, focus your notes on **Templates & files**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for templates & files. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does templates & files solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m2_l3",
            "moduleId": "c13_m2",
            "title": "Handlers & notifications",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Use modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.",
            "content": "# Handlers & notifications\n\n## Learning goal\nUnderstand handlers & notifications as part of Ansible: configuration patterns.\n\n## Core concepts\nUse modules and templates to describe intended state; handlers react to notified changes rather than restarting services unconditionally.\n\n## Topics in this module\n- Variables & precedence\n- Templates & files\n- Handlers & notifications\n\n## Guided practice\nDraft a config template and a notified handler for a disposable sample service.\n\nFor this topic, focus your notes on **Handlers & notifications**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for handlers & notifications. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does handlers & notifications solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          }
        ]
      },
      {
        "id": "c13_m3",
        "courseId": "c13",
        "title": "3. Reusable automation",
        "order": 3,
        "lessons": [
          {
            "id": "c13_m3_l1",
            "moduleId": "c13_m3",
            "title": "Roles & collections",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.",
            "content": "# Roles & collections\n\n## Learning goal\nUnderstand roles & collections as part of Ansible: reusable automation.\n\n## Core concepts\nRepeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.\n\n## Topics in this module\n- Roles & collections\n- Idempotence & checks\n- Vault & secret boundaries\n\n## Guided practice\nExplain a role layout and test the expected second-run behavior against a lab fixture.\n\nFor this topic, focus your notes on **Roles & collections**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for roles & collections. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does roles & collections solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m3_l2",
            "moduleId": "c13_m3",
            "title": "Idempotence & checks",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.",
            "content": "# Idempotence & checks\n\n## Learning goal\nUnderstand idempotence & checks as part of Ansible: reusable automation.\n\n## Core concepts\nRepeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.\n\n## Topics in this module\n- Roles & collections\n- Idempotence & checks\n- Vault & secret boundaries\n\n## Guided practice\nExplain a role layout and test the expected second-run behavior against a lab fixture.\n\nFor this topic, focus your notes on **Idempotence & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for idempotence & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does idempotence & checks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m3_l3",
            "moduleId": "c13_m3",
            "title": "Vault & secret boundaries",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Repeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.",
            "content": "# Vault & secret boundaries\n\n## Learning goal\nUnderstand vault & secret boundaries as part of Ansible: reusable automation.\n\n## Core concepts\nRepeatable plays should avoid unnecessary changes. Check mode coverage depends on modules and does not prove every live action is safe.\n\n## Topics in this module\n- Roles & collections\n- Idempotence & checks\n- Vault & secret boundaries\n\n## Guided practice\nExplain a role layout and test the expected second-run behavior against a lab fixture.\n\nFor this topic, focus your notes on **Vault & secret boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for vault & secret boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does vault & secret boundaries solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          }
        ]
      },
      {
        "id": "c13_m4",
        "courseId": "c13",
        "title": "4. Operations",
        "order": 4,
        "lessons": [
          {
            "id": "c13_m4_l1",
            "moduleId": "c13_m4",
            "title": "Limits & serial rollout",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.",
            "content": "# Limits & serial rollout\n\n## Learning goal\nUnderstand limits & serial rollout as part of Ansible: operations.\n\n## Core concepts\nRoll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.\n\n## Topics in this module\n- Limits & serial rollout\n- Failure recovery\n- Configuration capstone\n\n## Guided practice\nPrepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.\n\nFor this topic, focus your notes on **Limits & serial rollout**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for limits & serial rollout. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does limits & serial rollout solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m4_l2",
            "moduleId": "c13_m4",
            "title": "Failure recovery",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.",
            "content": "# Failure recovery\n\n## Learning goal\nUnderstand failure recovery as part of Ansible: operations.\n\n## Core concepts\nRoll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.\n\n## Topics in this module\n- Limits & serial rollout\n- Failure recovery\n- Configuration capstone\n\n## Guided practice\nPrepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.\n\nFor this topic, focus your notes on **Failure recovery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure recovery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does failure recovery solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          },
          {
            "id": "c13_m4_l3",
            "moduleId": "c13_m4",
            "title": "Configuration capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Roll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.",
            "content": "# Configuration capstone\n\n## Learning goal\nUnderstand configuration capstone as part of Ansible: operations.\n\n## Core concepts\nRoll out to verified target groups with bounded concurrency and evidence of result, rather than treating all hosts as interchangeable.\n\n## Topics in this module\n- Limits & serial rollout\n- Failure recovery\n- Configuration capstone\n\n## Guided practice\nPrepare a lab rollout plan with --limit, validation, a small first batch and a rollback procedure.\n\nFor this topic, focus your notes on **Configuration capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for configuration capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does configuration capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Ansible documentation](https://docs.ansible.com/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c14",
    "title": "Monitoring (Prometheus, Grafana)",
    "description": "Monitoring (Prometheus, Grafana) for DevOps engineers: metrics foundations, prometheus, grafana, alerting. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Observability",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Monitoring (Prometheus, Grafana)",
      "Observability",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c14_m1",
        "courseId": "c14",
        "title": "1. Metrics foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c14_m1_l1",
            "moduleId": "c14_m1",
            "title": "Counters, gauges & histograms",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.",
            "content": "# Counters, gauges & histograms\n\n## Learning goal\nUnderstand counters, gauges & histograms as part of Monitoring (Prometheus, Grafana): metrics foundations.\n\n## Core concepts\nMetrics represent measured behavior over time. Label choices determine series cardinality and operational cost.\n\n## Topics in this module\n- Counters, gauges & histograms\n- Labels & cardinality\n- Instrumentation\n\n## Guided practice\nChoose metric types and bounded labels for request count, in-flight work and latency.\n\nFor this topic, focus your notes on **Counters, gauges & histograms**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for counters, gauges & histograms. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does counters, gauges & histograms solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m1_l2",
            "moduleId": "c14_m1",
            "title": "Labels & cardinality",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.",
            "content": "# Labels & cardinality\n\n## Learning goal\nUnderstand labels & cardinality as part of Monitoring (Prometheus, Grafana): metrics foundations.\n\n## Core concepts\nMetrics represent measured behavior over time. Label choices determine series cardinality and operational cost.\n\n## Topics in this module\n- Counters, gauges & histograms\n- Labels & cardinality\n- Instrumentation\n\n## Guided practice\nChoose metric types and bounded labels for request count, in-flight work and latency.\n\nFor this topic, focus your notes on **Labels & cardinality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for labels & cardinality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does labels & cardinality solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m1_l3",
            "moduleId": "c14_m1",
            "title": "Instrumentation",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Metrics represent measured behavior over time. Label choices determine series cardinality and operational cost.",
            "content": "# Instrumentation\n\n## Learning goal\nUnderstand instrumentation as part of Monitoring (Prometheus, Grafana): metrics foundations.\n\n## Core concepts\nMetrics represent measured behavior over time. Label choices determine series cardinality and operational cost.\n\n## Topics in this module\n- Counters, gauges & histograms\n- Labels & cardinality\n- Instrumentation\n\n## Guided practice\nChoose metric types and bounded labels for request count, in-flight work and latency.\n\nFor this topic, focus your notes on **Instrumentation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for instrumentation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does instrumentation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          }
        ]
      },
      {
        "id": "c14_m2",
        "courseId": "c14",
        "title": "2. Prometheus",
        "order": 2,
        "lessons": [
          {
            "id": "c14_m2_l1",
            "moduleId": "c14_m2",
            "title": "Scrape targets & exporters",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.",
            "content": "# Scrape targets & exporters\n\n## Learning goal\nUnderstand scrape targets & exporters as part of Monitoring (Prometheus, Grafana): prometheus.\n\n## Core concepts\nPrometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.\n\n## Topics in this module\n- Scrape targets & exporters\n- PromQL fundamentals\n- Recording rules\n\n## Guided practice\nDraft a scrape configuration and explain an error-rate query using a controlled fixture.\n\nFor this topic, focus your notes on **Scrape targets & exporters**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for scrape targets & exporters. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does scrape targets & exporters solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m2_l2",
            "moduleId": "c14_m2",
            "title": "PromQL fundamentals",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.",
            "content": "# PromQL fundamentals\n\n## Learning goal\nUnderstand promql fundamentals as part of Monitoring (Prometheus, Grafana): prometheus.\n\n## Core concepts\nPrometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.\n\n## Topics in this module\n- Scrape targets & exporters\n- PromQL fundamentals\n- Recording rules\n\n## Guided practice\nDraft a scrape configuration and explain an error-rate query using a controlled fixture.\n\nFor this topic, focus your notes on **PromQL fundamentals**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for promql fundamentals. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does promql fundamentals solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m2_l3",
            "moduleId": "c14_m2",
            "title": "Recording rules",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Prometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.",
            "content": "# Recording rules\n\n## Learning goal\nUnderstand recording rules as part of Monitoring (Prometheus, Grafana): prometheus.\n\n## Core concepts\nPrometheus collects time series and queries them using expressions. Counter rate and raw counter totals answer different questions.\n\n## Topics in this module\n- Scrape targets & exporters\n- PromQL fundamentals\n- Recording rules\n\n## Guided practice\nDraft a scrape configuration and explain an error-rate query using a controlled fixture.\n\nFor this topic, focus your notes on **Recording rules**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recording rules. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does recording rules solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          }
        ]
      },
      {
        "id": "c14_m3",
        "courseId": "c14",
        "title": "3. Grafana",
        "order": 3,
        "lessons": [
          {
            "id": "c14_m3_l1",
            "moduleId": "c14_m3",
            "title": "Data sources",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.",
            "content": "# Data sources\n\n## Learning goal\nUnderstand data sources as part of Monitoring (Prometheus, Grafana): grafana.\n\n## Core concepts\nA dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.\n\n## Topics in this module\n- Data sources\n- Dashboards & variables\n- Useful visualizations\n\n## Guided practice\nSketch a dashboard linking traffic, errors, latency and saturation for the practice app.\n\nFor this topic, focus your notes on **Data sources**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data sources. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does data sources solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m3_l2",
            "moduleId": "c14_m3",
            "title": "Dashboards & variables",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.",
            "content": "# Dashboards & variables\n\n## Learning goal\nUnderstand dashboards & variables as part of Monitoring (Prometheus, Grafana): grafana.\n\n## Core concepts\nA dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.\n\n## Topics in this module\n- Data sources\n- Dashboards & variables\n- Useful visualizations\n\n## Guided practice\nSketch a dashboard linking traffic, errors, latency and saturation for the practice app.\n\nFor this topic, focus your notes on **Dashboards & variables**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dashboards & variables. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dashboards & variables solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m3_l3",
            "moduleId": "c14_m3",
            "title": "Useful visualizations",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.",
            "content": "# Useful visualizations\n\n## Learning goal\nUnderstand useful visualizations as part of Monitoring (Prometheus, Grafana): grafana.\n\n## Core concepts\nA dashboard should help answer a concrete operational question, with units, time range and query context clearly visible.\n\n## Topics in this module\n- Data sources\n- Dashboards & variables\n- Useful visualizations\n\n## Guided practice\nSketch a dashboard linking traffic, errors, latency and saturation for the practice app.\n\nFor this topic, focus your notes on **Useful visualizations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for useful visualizations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does useful visualizations solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          }
        ]
      },
      {
        "id": "c14_m4",
        "courseId": "c14",
        "title": "4. Alerting",
        "order": 4,
        "lessons": [
          {
            "id": "c14_m4_l1",
            "moduleId": "c14_m4",
            "title": "Symptoms & thresholds",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.",
            "content": "# Symptoms & thresholds\n\n## Learning goal\nUnderstand symptoms & thresholds as part of Monitoring (Prometheus, Grafana): alerting.\n\n## Core concepts\nActionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.\n\n## Topics in this module\n- Symptoms & thresholds\n- Routing & runbooks\n- Monitoring capstone\n\n## Guided practice\nDefine a sustained-error alert, a runbook and a no-impact test notification path.\n\nFor this topic, focus your notes on **Symptoms & thresholds**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for symptoms & thresholds. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does symptoms & thresholds solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m4_l2",
            "moduleId": "c14_m4",
            "title": "Routing & runbooks",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.",
            "content": "# Routing & runbooks\n\n## Learning goal\nUnderstand routing & runbooks as part of Monitoring (Prometheus, Grafana): alerting.\n\n## Core concepts\nActionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.\n\n## Topics in this module\n- Symptoms & thresholds\n- Routing & runbooks\n- Monitoring capstone\n\n## Guided practice\nDefine a sustained-error alert, a runbook and a no-impact test notification path.\n\nFor this topic, focus your notes on **Routing & runbooks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & runbooks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does routing & runbooks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          },
          {
            "id": "c14_m4_l3",
            "moduleId": "c14_m4",
            "title": "Monitoring capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Actionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.",
            "content": "# Monitoring capstone\n\n## Learning goal\nUnderstand monitoring capstone as part of Monitoring (Prometheus, Grafana): alerting.\n\n## Core concepts\nActionable alerts describe a user-impacting symptom and have an owner and response. Avoid paging on every noisy metric spike.\n\n## Topics in this module\n- Symptoms & thresholds\n- Routing & runbooks\n- Monitoring capstone\n\n## Guided practice\nDefine a sustained-error alert, a runbook and a no-impact test notification path.\n\nFor this topic, focus your notes on **Monitoring capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for monitoring capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does monitoring capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Monitoring (Prometheus, Grafana) documentation](https://prometheus.io/docs/introduction/overview/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c15",
    "title": "Logging & Tracing",
    "description": "Logging & Tracing for DevOps engineers: log design, log pipeline, distributed tracing, incident workflow. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Observability",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Logging & Tracing",
      "Observability",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c15_m1",
        "courseId": "c15",
        "title": "1. Log design",
        "order": 1,
        "lessons": [
          {
            "id": "c15_m1_l1",
            "moduleId": "c15_m1",
            "title": "Structured events",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.",
            "content": "# Structured events\n\n## Learning goal\nUnderstand structured events as part of Logging & Tracing: log design.\n\n## Core concepts\nStructured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.\n\n## Topics in this module\n- Structured events\n- Severity & correlation\n- Sensitive data redaction\n\n## Guided practice\nDesign a JSON event schema for a request start, failure and completion.\n\nFor this topic, focus your notes on **Structured events**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for structured events. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does structured events solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m1_l2",
            "moduleId": "c15_m1",
            "title": "Severity & correlation",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.",
            "content": "# Severity & correlation\n\n## Learning goal\nUnderstand severity & correlation as part of Logging & Tracing: log design.\n\n## Core concepts\nStructured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.\n\n## Topics in this module\n- Structured events\n- Severity & correlation\n- Sensitive data redaction\n\n## Guided practice\nDesign a JSON event schema for a request start, failure and completion.\n\nFor this topic, focus your notes on **Severity & correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for severity & correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does severity & correlation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m1_l3",
            "moduleId": "c15_m1",
            "title": "Sensitive data redaction",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Structured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.",
            "content": "# Sensitive data redaction\n\n## Learning goal\nUnderstand sensitive data redaction as part of Logging & Tracing: log design.\n\n## Core concepts\nStructured logs need timestamps, context and stable fields. Avoid exposing secrets or unnecessary personal data.\n\n## Topics in this module\n- Structured events\n- Severity & correlation\n- Sensitive data redaction\n\n## Guided practice\nDesign a JSON event schema for a request start, failure and completion.\n\nFor this topic, focus your notes on **Sensitive data redaction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sensitive data redaction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sensitive data redaction solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          }
        ]
      },
      {
        "id": "c15_m2",
        "courseId": "c15",
        "title": "2. Log pipeline",
        "order": 2,
        "lessons": [
          {
            "id": "c15_m2_l1",
            "moduleId": "c15_m2",
            "title": "Collection & parsing",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.",
            "content": "# Collection & parsing\n\n## Learning goal\nUnderstand collection & parsing as part of Logging & Tracing: log pipeline.\n\n## Core concepts\nCollection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.\n\n## Topics in this module\n- Collection & parsing\n- Storage & retention\n- Queries & investigation\n\n## Guided practice\nTrace a synthetic event through a proposed collector-to-store pipeline and a bounded query.\n\nFor this topic, focus your notes on **Collection & parsing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for collection & parsing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does collection & parsing solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m2_l2",
            "moduleId": "c15_m2",
            "title": "Storage & retention",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.",
            "content": "# Storage & retention\n\n## Learning goal\nUnderstand storage & retention as part of Logging & Tracing: log pipeline.\n\n## Core concepts\nCollection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.\n\n## Topics in this module\n- Collection & parsing\n- Storage & retention\n- Queries & investigation\n\n## Guided practice\nTrace a synthetic event through a proposed collector-to-store pipeline and a bounded query.\n\nFor this topic, focus your notes on **Storage & retention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & retention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does storage & retention solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m2_l3",
            "moduleId": "c15_m2",
            "title": "Queries & investigation",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Collection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.",
            "content": "# Queries & investigation\n\n## Learning goal\nUnderstand queries & investigation as part of Logging & Tracing: log pipeline.\n\n## Core concepts\nCollection, indexing and retention are separate stages. Confirm what evidence is missing or delayed before drawing conclusions.\n\n## Topics in this module\n- Collection & parsing\n- Storage & retention\n- Queries & investigation\n\n## Guided practice\nTrace a synthetic event through a proposed collector-to-store pipeline and a bounded query.\n\nFor this topic, focus your notes on **Queries & investigation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for queries & investigation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does queries & investigation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          }
        ]
      },
      {
        "id": "c15_m3",
        "courseId": "c15",
        "title": "3. Distributed tracing",
        "order": 3,
        "lessons": [
          {
            "id": "c15_m3_l1",
            "moduleId": "c15_m3",
            "title": "Spans & parent context",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.",
            "content": "# Spans & parent context\n\n## Learning goal\nUnderstand spans & parent context as part of Logging & Tracing: distributed tracing.\n\n## Core concepts\nTraces connect operations across boundaries using propagated context. Sampling affects which requests are visible.\n\n## Topics in this module\n- Spans & parent context\n- Context propagation\n- Sampling\n\n## Guided practice\nDraw spans for a client request across two services and one database call.\n\nFor this topic, focus your notes on **Spans & parent context**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for spans & parent context. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does spans & parent context solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m3_l2",
            "moduleId": "c15_m3",
            "title": "Context propagation",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.",
            "content": "# Context propagation\n\n## Learning goal\nUnderstand context propagation as part of Logging & Tracing: distributed tracing.\n\n## Core concepts\nTraces connect operations across boundaries using propagated context. Sampling affects which requests are visible.\n\n## Topics in this module\n- Spans & parent context\n- Context propagation\n- Sampling\n\n## Guided practice\nDraw spans for a client request across two services and one database call.\n\nFor this topic, focus your notes on **Context propagation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for context propagation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does context propagation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m3_l3",
            "moduleId": "c15_m3",
            "title": "Sampling",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Traces connect operations across boundaries using propagated context. Sampling affects which requests are visible.",
            "content": "# Sampling\n\n## Learning goal\nUnderstand sampling as part of Logging & Tracing: distributed tracing.\n\n## Core concepts\nTraces connect operations across boundaries using propagated context. Sampling affects which requests are visible.\n\n## Topics in this module\n- Spans & parent context\n- Context propagation\n- Sampling\n\n## Guided practice\nDraw spans for a client request across two services and one database call.\n\nFor this topic, focus your notes on **Sampling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sampling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sampling solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          }
        ]
      },
      {
        "id": "c15_m4",
        "courseId": "c15",
        "title": "4. Incident workflow",
        "order": 4,
        "lessons": [
          {
            "id": "c15_m4_l1",
            "moduleId": "c15_m4",
            "title": "Metrics-to-trace-to-log",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Correlate evidence by time and request identity without assuming every correlation proves causation.",
            "content": "# Metrics-to-trace-to-log\n\n## Learning goal\nUnderstand metrics-to-trace-to-log as part of Logging & Tracing: incident workflow.\n\n## Core concepts\nCorrelate evidence by time and request identity without assuming every correlation proves causation.\n\n## Topics in this module\n- Metrics-to-trace-to-log\n- Latency breakdown\n- Observability capstone\n\n## Guided practice\nInvestigate an instructor-provided slow request fixture and write a timeline with evidence gaps.\n\nFor this topic, focus your notes on **Metrics-to-trace-to-log**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for metrics-to-trace-to-log. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does metrics-to-trace-to-log solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m4_l2",
            "moduleId": "c15_m4",
            "title": "Latency breakdown",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Correlate evidence by time and request identity without assuming every correlation proves causation.",
            "content": "# Latency breakdown\n\n## Learning goal\nUnderstand latency breakdown as part of Logging & Tracing: incident workflow.\n\n## Core concepts\nCorrelate evidence by time and request identity without assuming every correlation proves causation.\n\n## Topics in this module\n- Metrics-to-trace-to-log\n- Latency breakdown\n- Observability capstone\n\n## Guided practice\nInvestigate an instructor-provided slow request fixture and write a timeline with evidence gaps.\n\nFor this topic, focus your notes on **Latency breakdown**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency breakdown. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does latency breakdown solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          },
          {
            "id": "c15_m4_l3",
            "moduleId": "c15_m4",
            "title": "Observability capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Correlate evidence by time and request identity without assuming every correlation proves causation.",
            "content": "# Observability capstone\n\n## Learning goal\nUnderstand observability capstone as part of Logging & Tracing: incident workflow.\n\n## Core concepts\nCorrelate evidence by time and request identity without assuming every correlation proves causation.\n\n## Topics in this module\n- Metrics-to-trace-to-log\n- Latency breakdown\n- Observability capstone\n\n## Guided practice\nInvestigate an instructor-provided slow request fixture and write a timeline with evidence gaps.\n\nFor this topic, focus your notes on **Observability capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for observability capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does observability capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Logging & Tracing documentation](https://opentelemetry.io/docs/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c16",
    "title": "Security & Secrets",
    "description": "Security & Secrets for DevOps engineers: security foundations, secrets lifecycle, delivery security, response & resilience. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Security",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Security & Secrets",
      "Security",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c16_m1",
        "courseId": "c16",
        "title": "1. Security foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c16_m1_l1",
            "moduleId": "c16_m1",
            "title": "Least privilege",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.",
            "content": "# Least privilege\n\n## Learning goal\nUnderstand least privilege as part of Security & Secrets: security foundations.\n\n## Core concepts\nIdentify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.\n\n## Topics in this module\n- Least privilege\n- Threat modeling\n- Trust boundaries\n\n## Guided practice\nDraw the trust boundaries for a CI runner deploying an application.\n\nFor this topic, focus your notes on **Least privilege**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for least privilege. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does least privilege solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m1_l2",
            "moduleId": "c16_m1",
            "title": "Threat modeling",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.",
            "content": "# Threat modeling\n\n## Learning goal\nUnderstand threat modeling as part of Security & Secrets: security foundations.\n\n## Core concepts\nIdentify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.\n\n## Topics in this module\n- Least privilege\n- Threat modeling\n- Trust boundaries\n\n## Guided practice\nDraw the trust boundaries for a CI runner deploying an application.\n\nFor this topic, focus your notes on **Threat modeling**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for threat modeling. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does threat modeling solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m1_l3",
            "moduleId": "c16_m1",
            "title": "Trust boundaries",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Identify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.",
            "content": "# Trust boundaries\n\n## Learning goal\nUnderstand trust boundaries as part of Security & Secrets: security foundations.\n\n## Core concepts\nIdentify assets, principals and trust boundaries before choosing controls. Authentication establishes identity; authorization constrains actions.\n\n## Topics in this module\n- Least privilege\n- Threat modeling\n- Trust boundaries\n\n## Guided practice\nDraw the trust boundaries for a CI runner deploying an application.\n\nFor this topic, focus your notes on **Trust boundaries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for trust boundaries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does trust boundaries solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          }
        ]
      },
      {
        "id": "c16_m2",
        "courseId": "c16",
        "title": "2. Secrets lifecycle",
        "order": 2,
        "lessons": [
          {
            "id": "c16_m2_l1",
            "moduleId": "c16_m2",
            "title": "Storage & injection",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.",
            "content": "# Storage & injection\n\n## Learning goal\nUnderstand storage & injection as part of Security & Secrets: secrets lifecycle.\n\n## Core concepts\nA secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.\n\n## Topics in this module\n- Storage & injection\n- Rotation & revocation\n- Audit & leakage prevention\n\n## Guided practice\nDesign a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.\n\nFor this topic, focus your notes on **Storage & injection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for storage & injection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does storage & injection solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m2_l2",
            "moduleId": "c16_m2",
            "title": "Rotation & revocation",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.",
            "content": "# Rotation & revocation\n\n## Learning goal\nUnderstand rotation & revocation as part of Security & Secrets: secrets lifecycle.\n\n## Core concepts\nA secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.\n\n## Topics in this module\n- Storage & injection\n- Rotation & revocation\n- Audit & leakage prevention\n\n## Guided practice\nDesign a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.\n\nFor this topic, focus your notes on **Rotation & revocation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for rotation & revocation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does rotation & revocation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m2_l3",
            "moduleId": "c16_m2",
            "title": "Audit & leakage prevention",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.",
            "content": "# Audit & leakage prevention\n\n## Learning goal\nUnderstand audit & leakage prevention as part of Security & Secrets: secrets lifecycle.\n\n## Core concepts\nA secret needs an owner, controlled distribution and a tested replacement/revocation path. A masked log field is not protection for every output.\n\n## Topics in this module\n- Storage & injection\n- Rotation & revocation\n- Audit & leakage prevention\n\n## Guided practice\nDesign a rotation procedure that avoids committing credentials or creating unnecessary long-lived access.\n\nFor this topic, focus your notes on **Audit & leakage prevention**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for audit & leakage prevention. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does audit & leakage prevention solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          }
        ]
      },
      {
        "id": "c16_m3",
        "courseId": "c16",
        "title": "3. Delivery security",
        "order": 3,
        "lessons": [
          {
            "id": "c16_m3_l1",
            "moduleId": "c16_m3",
            "title": "Dependency & image scanning",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.",
            "content": "# Dependency & image scanning\n\n## Learning goal\nUnderstand dependency & image scanning as part of Security & Secrets: delivery security.\n\n## Core concepts\nScanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.\n\n## Topics in this module\n- Dependency & image scanning\n- Artifact provenance\n- Workload identity\n\n## Guided practice\nCreate a pipeline review checklist for dependencies, artifacts and deployment identity.\n\nFor this topic, focus your notes on **Dependency & image scanning**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dependency & image scanning. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does dependency & image scanning solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m3_l2",
            "moduleId": "c16_m3",
            "title": "Artifact provenance",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.",
            "content": "# Artifact provenance\n\n## Learning goal\nUnderstand artifact provenance as part of Security & Secrets: delivery security.\n\n## Core concepts\nScanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.\n\n## Topics in this module\n- Dependency & image scanning\n- Artifact provenance\n- Workload identity\n\n## Guided practice\nCreate a pipeline review checklist for dependencies, artifacts and deployment identity.\n\nFor this topic, focus your notes on **Artifact provenance**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for artifact provenance. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does artifact provenance solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m3_l3",
            "moduleId": "c16_m3",
            "title": "Workload identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Scanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.",
            "content": "# Workload identity\n\n## Learning goal\nUnderstand workload identity as part of Security & Secrets: delivery security.\n\n## Core concepts\nScanning reports known findings and does not alone establish artifact trust. Tie release identity to reviewed source and build evidence.\n\n## Topics in this module\n- Dependency & image scanning\n- Artifact provenance\n- Workload identity\n\n## Guided practice\nCreate a pipeline review checklist for dependencies, artifacts and deployment identity.\n\nFor this topic, focus your notes on **Workload identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for workload identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does workload identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          }
        ]
      },
      {
        "id": "c16_m4",
        "courseId": "c16",
        "title": "4. Response & resilience",
        "order": 4,
        "lessons": [
          {
            "id": "c16_m4_l1",
            "moduleId": "c16_m4",
            "title": "Incident containment",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Respond with scoped containment and evidence preservation while planning recovery and credential replacement.",
            "content": "# Incident containment\n\n## Learning goal\nUnderstand incident containment as part of Security & Secrets: response & resilience.\n\n## Core concepts\nRespond with scoped containment and evidence preservation while planning recovery and credential replacement.\n\n## Topics in this module\n- Incident containment\n- Access review\n- Security capstone\n\n## Guided practice\nTabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.\n\nFor this topic, focus your notes on **Incident containment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for incident containment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does incident containment solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m4_l2",
            "moduleId": "c16_m4",
            "title": "Access review",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Respond with scoped containment and evidence preservation while planning recovery and credential replacement.",
            "content": "# Access review\n\n## Learning goal\nUnderstand access review as part of Security & Secrets: response & resilience.\n\n## Core concepts\nRespond with scoped containment and evidence preservation while planning recovery and credential replacement.\n\n## Topics in this module\n- Incident containment\n- Access review\n- Security capstone\n\n## Guided practice\nTabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.\n\nFor this topic, focus your notes on **Access review**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for access review. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does access review solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          },
          {
            "id": "c16_m4_l3",
            "moduleId": "c16_m4",
            "title": "Security capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Respond with scoped containment and evidence preservation while planning recovery and credential replacement.",
            "content": "# Security capstone\n\n## Learning goal\nUnderstand security capstone as part of Security & Secrets: response & resilience.\n\n## Core concepts\nRespond with scoped containment and evidence preservation while planning recovery and credential replacement.\n\n## Topics in this module\n- Incident containment\n- Access review\n- Security capstone\n\n## Guided practice\nTabletop a leaked practice token without generating a real credential; identify revoke, assess, replace and verify steps.\n\nFor this topic, focus your notes on **Security capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for security capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does security capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Security & Secrets documentation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c17",
    "title": "Performance Testing",
    "description": "Performance Testing for DevOps engineers: test design, load models, implementation, analysis. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Testing",
    "level": "intermediate",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Performance Testing",
      "Testing",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c17_m1",
        "courseId": "c17",
        "title": "1. Test design",
        "order": 1,
        "lessons": [
          {
            "id": "c17_m1_l1",
            "moduleId": "c17_m1",
            "title": "Objectives & workload",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.",
            "content": "# Objectives & workload\n\n## Learning goal\nUnderstand objectives & workload as part of Performance Testing: test design.\n\n## Core concepts\nDefine the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.\n\n## Topics in this module\n- Objectives & workload\n- Latency percentiles\n- Throughput & errors\n\n## Guided practice\nWrite a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.\n\nFor this topic, focus your notes on **Objectives & workload**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for objectives & workload. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does objectives & workload solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m1_l2",
            "moduleId": "c17_m1",
            "title": "Latency percentiles",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.",
            "content": "# Latency percentiles\n\n## Learning goal\nUnderstand latency percentiles as part of Performance Testing: test design.\n\n## Core concepts\nDefine the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.\n\n## Topics in this module\n- Objectives & workload\n- Latency percentiles\n- Throughput & errors\n\n## Guided practice\nWrite a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.\n\nFor this topic, focus your notes on **Latency percentiles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for latency percentiles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does latency percentiles solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m1_l3",
            "moduleId": "c17_m1",
            "title": "Throughput & errors",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Define the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.",
            "content": "# Throughput & errors\n\n## Learning goal\nUnderstand throughput & errors as part of Performance Testing: test design.\n\n## Core concepts\nDefine the user-visible objective and representative workload before generating load. Averages can hide slow tail behavior.\n\n## Topics in this module\n- Objectives & workload\n- Latency percentiles\n- Throughput & errors\n\n## Guided practice\nWrite a performance hypothesis with p95 latency, error-rate and throughput acceptance criteria.\n\nFor this topic, focus your notes on **Throughput & errors**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for throughput & errors. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does throughput & errors solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          }
        ]
      },
      {
        "id": "c17_m2",
        "courseId": "c17",
        "title": "2. Load models",
        "order": 2,
        "lessons": [
          {
            "id": "c17_m2_l1",
            "moduleId": "c17_m2",
            "title": "Smoke & baseline",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Each test type answers a different question about capacity, failure response or sustained behavior.",
            "content": "# Smoke & baseline\n\n## Learning goal\nUnderstand smoke & baseline as part of Performance Testing: load models.\n\n## Core concepts\nEach test type answers a different question about capacity, failure response or sustained behavior.\n\n## Topics in this module\n- Smoke & baseline\n- Load, stress & spike\n- Soak testing\n\n## Guided practice\nPlan a bounded smoke test against a disposable local service, including a stop condition.\n\nFor this topic, focus your notes on **Smoke & baseline**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for smoke & baseline. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does smoke & baseline solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m2_l2",
            "moduleId": "c17_m2",
            "title": "Load, stress & spike",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Each test type answers a different question about capacity, failure response or sustained behavior.",
            "content": "# Load, stress & spike\n\n## Learning goal\nUnderstand load, stress & spike as part of Performance Testing: load models.\n\n## Core concepts\nEach test type answers a different question about capacity, failure response or sustained behavior.\n\n## Topics in this module\n- Smoke & baseline\n- Load, stress & spike\n- Soak testing\n\n## Guided practice\nPlan a bounded smoke test against a disposable local service, including a stop condition.\n\nFor this topic, focus your notes on **Load, stress & spike**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for load, stress & spike. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does load, stress & spike solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m2_l3",
            "moduleId": "c17_m2",
            "title": "Soak testing",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Each test type answers a different question about capacity, failure response or sustained behavior.",
            "content": "# Soak testing\n\n## Learning goal\nUnderstand soak testing as part of Performance Testing: load models.\n\n## Core concepts\nEach test type answers a different question about capacity, failure response or sustained behavior.\n\n## Topics in this module\n- Smoke & baseline\n- Load, stress & spike\n- Soak testing\n\n## Guided practice\nPlan a bounded smoke test against a disposable local service, including a stop condition.\n\nFor this topic, focus your notes on **Soak testing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for soak testing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does soak testing solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          }
        ]
      },
      {
        "id": "c17_m3",
        "courseId": "c17",
        "title": "3. Implementation",
        "order": 3,
        "lessons": [
          {
            "id": "c17_m3_l1",
            "moduleId": "c17_m3",
            "title": "k6 scripts & checks",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.",
            "content": "# k6 scripts & checks\n\n## Learning goal\nUnderstand k6 scripts & checks as part of Performance Testing: implementation.\n\n## Core concepts\nChecks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.\n\n## Topics in this module\n- k6 scripts & checks\n- Data & environment\n- Thresholds & reports\n\n## Guided practice\nDraft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.\n\nFor this topic, focus your notes on **k6 scripts & checks**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for k6 scripts & checks. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does k6 scripts & checks solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m3_l2",
            "moduleId": "c17_m3",
            "title": "Data & environment",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.",
            "content": "# Data & environment\n\n## Learning goal\nUnderstand data & environment as part of Performance Testing: implementation.\n\n## Core concepts\nChecks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.\n\n## Topics in this module\n- k6 scripts & checks\n- Data & environment\n- Thresholds & reports\n\n## Guided practice\nDraft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.\n\nFor this topic, focus your notes on **Data & environment**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data & environment. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does data & environment solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m3_l3",
            "moduleId": "c17_m3",
            "title": "Thresholds & reports",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Checks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.",
            "content": "# Thresholds & reports\n\n## Learning goal\nUnderstand thresholds & reports as part of Performance Testing: implementation.\n\n## Core concepts\nChecks validate responses; test thresholds define acceptance. Keep test data isolated and avoid shared production targets.\n\n## Topics in this module\n- k6 scripts & checks\n- Data & environment\n- Thresholds & reports\n\n## Guided practice\nDraft a minimal k6 scenario and explain its virtual-user/rate model and thresholds.\n\nFor this topic, focus your notes on **Thresholds & reports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for thresholds & reports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does thresholds & reports solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          }
        ]
      },
      {
        "id": "c17_m4",
        "courseId": "c17",
        "title": "4. Analysis",
        "order": 4,
        "lessons": [
          {
            "id": "c17_m4_l1",
            "moduleId": "c17_m4",
            "title": "Bottleneck correlation",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.",
            "content": "# Bottleneck correlation\n\n## Learning goal\nUnderstand bottleneck correlation as part of Performance Testing: analysis.\n\n## Core concepts\nCompare controlled runs and correlate application/resource evidence before attributing a bottleneck.\n\n## Topics in this module\n- Bottleneck correlation\n- Regression comparison\n- Performance capstone\n\n## Guided practice\nProduce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.\n\nFor this topic, focus your notes on **Bottleneck correlation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for bottleneck correlation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does bottleneck correlation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m4_l2",
            "moduleId": "c17_m4",
            "title": "Regression comparison",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.",
            "content": "# Regression comparison\n\n## Learning goal\nUnderstand regression comparison as part of Performance Testing: analysis.\n\n## Core concepts\nCompare controlled runs and correlate application/resource evidence before attributing a bottleneck.\n\n## Topics in this module\n- Bottleneck correlation\n- Regression comparison\n- Performance capstone\n\n## Guided practice\nProduce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.\n\nFor this topic, focus your notes on **Regression comparison**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for regression comparison. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does regression comparison solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          },
          {
            "id": "c17_m4_l3",
            "moduleId": "c17_m4",
            "title": "Performance capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Compare controlled runs and correlate application/resource evidence before attributing a bottleneck.",
            "content": "# Performance capstone\n\n## Learning goal\nUnderstand performance capstone as part of Performance Testing: analysis.\n\n## Core concepts\nCompare controlled runs and correlate application/resource evidence before attributing a bottleneck.\n\n## Topics in this module\n- Bottleneck correlation\n- Regression comparison\n- Performance capstone\n\n## Guided practice\nProduce a baseline-versus-change report with environment, uncertainty and a bounded next experiment.\n\nFor this topic, focus your notes on **Performance capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for performance capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does performance capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Performance Testing documentation](https://grafana.com/docs/k6/latest/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c18",
    "title": "GitOps (ArgoCD)",
    "description": "GitOps (ArgoCD) for DevOps engineers: gitops principles, argo cd model, controlled reconciliation, promotion workflow. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Delivery",
    "level": "advanced",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "GitOps (ArgoCD)",
      "Delivery",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c18_m1",
        "courseId": "c18",
        "title": "1. GitOps principles",
        "order": 1,
        "lessons": [
          {
            "id": "c18_m1_l1",
            "moduleId": "c18_m1",
            "title": "Desired state in Git",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.",
            "content": "# Desired state in Git\n\n## Learning goal\nUnderstand desired state in git as part of GitOps (ArgoCD): gitops principles.\n\n## Core concepts\nA controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.\n\n## Topics in this module\n- Desired state in Git\n- Reconciliation & drift\n- Pull-based delivery\n\n## Guided practice\nDraw a path from reviewed manifest commit to reconciled workload in a training cluster.\n\nFor this topic, focus your notes on **Desired state in Git**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for desired state in git. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does desired state in git solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m1_l2",
            "moduleId": "c18_m1",
            "title": "Reconciliation & drift",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.",
            "content": "# Reconciliation & drift\n\n## Learning goal\nUnderstand reconciliation & drift as part of GitOps (ArgoCD): gitops principles.\n\n## Core concepts\nA controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.\n\n## Topics in this module\n- Desired state in Git\n- Reconciliation & drift\n- Pull-based delivery\n\n## Guided practice\nDraw a path from reviewed manifest commit to reconciled workload in a training cluster.\n\nFor this topic, focus your notes on **Reconciliation & drift**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for reconciliation & drift. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does reconciliation & drift solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m1_l3",
            "moduleId": "c18_m1",
            "title": "Pull-based delivery",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.",
            "content": "# Pull-based delivery\n\n## Learning goal\nUnderstand pull-based delivery as part of GitOps (ArgoCD): gitops principles.\n\n## Core concepts\nA controller compares declared state with actual state. Git review and cluster reconciliation are separate parts of delivery.\n\n## Topics in this module\n- Desired state in Git\n- Reconciliation & drift\n- Pull-based delivery\n\n## Guided practice\nDraw a path from reviewed manifest commit to reconciled workload in a training cluster.\n\nFor this topic, focus your notes on **Pull-based delivery**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pull-based delivery. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does pull-based delivery solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          }
        ]
      },
      {
        "id": "c18_m2",
        "courseId": "c18",
        "title": "2. Argo CD model",
        "order": 2,
        "lessons": [
          {
            "id": "c18_m2_l1",
            "moduleId": "c18_m2",
            "title": "Applications & projects",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Application configuration selects a source and destination; sync status and resource health answer different questions.",
            "content": "# Applications & projects\n\n## Learning goal\nUnderstand applications & projects as part of GitOps (ArgoCD): argo cd model.\n\n## Core concepts\nApplication configuration selects a source and destination; sync status and resource health answer different questions.\n\n## Topics in this module\n- Applications & projects\n- Sources & destinations\n- Sync & health\n\n## Guided practice\nDraft a training Application and explain its repository, path and namespace.\n\nFor this topic, focus your notes on **Applications & projects**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for applications & projects. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does applications & projects solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m2_l2",
            "moduleId": "c18_m2",
            "title": "Sources & destinations",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Application configuration selects a source and destination; sync status and resource health answer different questions.",
            "content": "# Sources & destinations\n\n## Learning goal\nUnderstand sources & destinations as part of GitOps (ArgoCD): argo cd model.\n\n## Core concepts\nApplication configuration selects a source and destination; sync status and resource health answer different questions.\n\n## Topics in this module\n- Applications & projects\n- Sources & destinations\n- Sync & health\n\n## Guided practice\nDraft a training Application and explain its repository, path and namespace.\n\nFor this topic, focus your notes on **Sources & destinations**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sources & destinations. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sources & destinations solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m2_l3",
            "moduleId": "c18_m2",
            "title": "Sync & health",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Application configuration selects a source and destination; sync status and resource health answer different questions.",
            "content": "# Sync & health\n\n## Learning goal\nUnderstand sync & health as part of GitOps (ArgoCD): argo cd model.\n\n## Core concepts\nApplication configuration selects a source and destination; sync status and resource health answer different questions.\n\n## Topics in this module\n- Applications & projects\n- Sources & destinations\n- Sync & health\n\n## Guided practice\nDraft a training Application and explain its repository, path and namespace.\n\nFor this topic, focus your notes on **Sync & health**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sync & health. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sync & health solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          }
        ]
      },
      {
        "id": "c18_m3",
        "courseId": "c18",
        "title": "3. Controlled reconciliation",
        "order": 3,
        "lessons": [
          {
            "id": "c18_m3_l1",
            "moduleId": "c18_m3",
            "title": "Manual versus auto sync",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.",
            "content": "# Manual versus auto sync\n\n## Learning goal\nUnderstand manual versus auto sync as part of GitOps (ArgoCD): controlled reconciliation.\n\n## Core concepts\nAutomated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.\n\n## Topics in this module\n- Manual versus auto sync\n- Pruning & self-heal\n- Secrets & access\n\n## Guided practice\nReview a drift scenario and state which changes should be reconciled or investigated first.\n\nFor this topic, focus your notes on **Manual versus auto sync**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for manual versus auto sync. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does manual versus auto sync solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m3_l2",
            "moduleId": "c18_m3",
            "title": "Pruning & self-heal",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.",
            "content": "# Pruning & self-heal\n\n## Learning goal\nUnderstand pruning & self-heal as part of GitOps (ArgoCD): controlled reconciliation.\n\n## Core concepts\nAutomated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.\n\n## Topics in this module\n- Manual versus auto sync\n- Pruning & self-heal\n- Secrets & access\n\n## Guided practice\nReview a drift scenario and state which changes should be reconciled or investigated first.\n\nFor this topic, focus your notes on **Pruning & self-heal**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for pruning & self-heal. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does pruning & self-heal solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m3_l3",
            "moduleId": "c18_m3",
            "title": "Secrets & access",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Automated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.",
            "content": "# Secrets & access\n\n## Learning goal\nUnderstand secrets & access as part of GitOps (ArgoCD): controlled reconciliation.\n\n## Core concepts\nAutomated reconciliation and pruning can change or remove resources, so scope permissions and review ownership.\n\n## Topics in this module\n- Manual versus auto sync\n- Pruning & self-heal\n- Secrets & access\n\n## Guided practice\nReview a drift scenario and state which changes should be reconciled or investigated first.\n\nFor this topic, focus your notes on **Secrets & access**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for secrets & access. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does secrets & access solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          }
        ]
      },
      {
        "id": "c18_m4",
        "courseId": "c18",
        "title": "4. Promotion workflow",
        "order": 4,
        "lessons": [
          {
            "id": "c18_m4_l1",
            "moduleId": "c18_m4",
            "title": "Environment overlays",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Promote reviewed desired state while maintaining clear environment boundaries and recovery options.",
            "content": "# Environment overlays\n\n## Learning goal\nUnderstand environment overlays as part of GitOps (ArgoCD): promotion workflow.\n\n## Core concepts\nPromote reviewed desired state while maintaining clear environment boundaries and recovery options.\n\n## Topics in this module\n- Environment overlays\n- Progressive delivery concepts\n- GitOps capstone\n\n## Guided practice\nPrepare a local promotion/rollback runbook using manifests, controller status and workload verification.\n\nFor this topic, focus your notes on **Environment overlays**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for environment overlays. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does environment overlays solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m4_l2",
            "moduleId": "c18_m4",
            "title": "Progressive delivery concepts",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Promote reviewed desired state while maintaining clear environment boundaries and recovery options.",
            "content": "# Progressive delivery concepts\n\n## Learning goal\nUnderstand progressive delivery concepts as part of GitOps (ArgoCD): promotion workflow.\n\n## Core concepts\nPromote reviewed desired state while maintaining clear environment boundaries and recovery options.\n\n## Topics in this module\n- Environment overlays\n- Progressive delivery concepts\n- GitOps capstone\n\n## Guided practice\nPrepare a local promotion/rollback runbook using manifests, controller status and workload verification.\n\nFor this topic, focus your notes on **Progressive delivery concepts**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive delivery concepts. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does progressive delivery concepts solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          },
          {
            "id": "c18_m4_l3",
            "moduleId": "c18_m4",
            "title": "GitOps capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Promote reviewed desired state while maintaining clear environment boundaries and recovery options.",
            "content": "# GitOps capstone\n\n## Learning goal\nUnderstand gitops capstone as part of GitOps (ArgoCD): promotion workflow.\n\n## Core concepts\nPromote reviewed desired state while maintaining clear environment boundaries and recovery options.\n\n## Topics in this module\n- Environment overlays\n- Progressive delivery concepts\n- GitOps capstone\n\n## Guided practice\nPrepare a local promotion/rollback runbook using manifests, controller status and workload verification.\n\nFor this topic, focus your notes on **GitOps capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for gitops capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does gitops capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[GitOps (ArgoCD) documentation](https://argo-cd.readthedocs.io/en/stable/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c19",
    "title": "Service Mesh",
    "description": "Service Mesh for DevOps engineers: mesh foundations, traffic management, service security, mesh operations. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Networking",
    "level": "advanced",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "Service Mesh",
      "Networking",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c19_m1",
        "courseId": "c19",
        "title": "1. Mesh foundations",
        "order": 1,
        "lessons": [
          {
            "id": "c19_m1_l1",
            "moduleId": "c19_m1",
            "title": "Data and control plane",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.",
            "content": "# Data and control plane\n\n## Learning goal\nUnderstand data and control plane as part of Service Mesh: mesh foundations.\n\n## Core concepts\nA mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.\n\n## Topics in this module\n- Data and control plane\n- Proxies & identity\n- When a mesh helps\n\n## Guided practice\nExplain the difference between ingress, service networking and an application-layer mesh.\n\nFor this topic, focus your notes on **Data and control plane**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for data and control plane. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does data and control plane solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m1_l2",
            "moduleId": "c19_m1",
            "title": "Proxies & identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.",
            "content": "# Proxies & identity\n\n## Learning goal\nUnderstand proxies & identity as part of Service Mesh: mesh foundations.\n\n## Core concepts\nA mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.\n\n## Topics in this module\n- Data and control plane\n- Proxies & identity\n- When a mesh helps\n\n## Guided practice\nExplain the difference between ingress, service networking and an application-layer mesh.\n\nFor this topic, focus your notes on **Proxies & identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does proxies & identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m1_l3",
            "moduleId": "c19_m1",
            "title": "When a mesh helps",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "A mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.",
            "content": "# When a mesh helps\n\n## Learning goal\nUnderstand when a mesh helps as part of Service Mesh: mesh foundations.\n\n## Core concepts\nA mesh provides service-to-service capabilities through its selected data-plane architecture. Benefits must justify resource and operational overhead.\n\n## Topics in this module\n- Data and control plane\n- Proxies & identity\n- When a mesh helps\n\n## Guided practice\nExplain the difference between ingress, service networking and an application-layer mesh.\n\nFor this topic, focus your notes on **When a mesh helps**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for when a mesh helps. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does when a mesh helps solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c19_m2",
        "courseId": "c19",
        "title": "2. Traffic management",
        "order": 2,
        "lessons": [
          {
            "id": "c19_m2_l1",
            "moduleId": "c19_m2",
            "title": "Routing & subsets",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.",
            "content": "# Routing & subsets\n\n## Learning goal\nUnderstand routing & subsets as part of Service Mesh: traffic management.\n\n## Core concepts\nTimeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.\n\n## Topics in this module\n- Routing & subsets\n- Timeouts & retries\n- Progressive traffic\n\n## Guided practice\nDesign a canary routing plan with success criteria and a clearly bounded rollback.\n\nFor this topic, focus your notes on **Routing & subsets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & subsets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does routing & subsets solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m2_l2",
            "moduleId": "c19_m2",
            "title": "Timeouts & retries",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.",
            "content": "# Timeouts & retries\n\n## Learning goal\nUnderstand timeouts & retries as part of Service Mesh: traffic management.\n\n## Core concepts\nTimeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.\n\n## Topics in this module\n- Routing & subsets\n- Timeouts & retries\n- Progressive traffic\n\n## Guided practice\nDesign a canary routing plan with success criteria and a clearly bounded rollback.\n\nFor this topic, focus your notes on **Timeouts & retries**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for timeouts & retries. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does timeouts & retries solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m2_l3",
            "moduleId": "c19_m2",
            "title": "Progressive traffic",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Timeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.",
            "content": "# Progressive traffic\n\n## Learning goal\nUnderstand progressive traffic as part of Service Mesh: traffic management.\n\n## Core concepts\nTimeout and retry policy must fit application behavior; retries can amplify load and duplicate effects.\n\n## Topics in this module\n- Routing & subsets\n- Timeouts & retries\n- Progressive traffic\n\n## Guided practice\nDesign a canary routing plan with success criteria and a clearly bounded rollback.\n\nFor this topic, focus your notes on **Progressive traffic**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for progressive traffic. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does progressive traffic solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c19_m3",
        "courseId": "c19",
        "title": "3. Service security",
        "order": 3,
        "lessons": [
          {
            "id": "c19_m3_l1",
            "moduleId": "c19_m3",
            "title": "mTLS identity",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.",
            "content": "# mTLS identity\n\n## Learning goal\nUnderstand mtls identity as part of Service Mesh: service security.\n\n## Core concepts\nTransport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.\n\n## Topics in this module\n- mTLS identity\n- Authorization policies\n- Certificate lifecycle\n\n## Guided practice\nDescribe which service identity may call a private endpoint and how denied access is observed.\n\nFor this topic, focus your notes on **mTLS identity**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mtls identity. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does mtls identity solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m3_l2",
            "moduleId": "c19_m3",
            "title": "Authorization policies",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.",
            "content": "# Authorization policies\n\n## Learning goal\nUnderstand authorization policies as part of Service Mesh: service security.\n\n## Core concepts\nTransport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.\n\n## Topics in this module\n- mTLS identity\n- Authorization policies\n- Certificate lifecycle\n\n## Guided practice\nDescribe which service identity may call a private endpoint and how denied access is observed.\n\nFor this topic, focus your notes on **Authorization policies**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for authorization policies. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does authorization policies solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m3_l3",
            "moduleId": "c19_m3",
            "title": "Certificate lifecycle",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Transport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.",
            "content": "# Certificate lifecycle\n\n## Learning goal\nUnderstand certificate lifecycle as part of Service Mesh: service security.\n\n## Core concepts\nTransport identity and authorization are distinct. Verify enforcement and certificate lifecycle rather than assuming encryption implies permission.\n\n## Topics in this module\n- mTLS identity\n- Authorization policies\n- Certificate lifecycle\n\n## Guided practice\nDescribe which service identity may call a private endpoint and how denied access is observed.\n\nFor this topic, focus your notes on **Certificate lifecycle**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for certificate lifecycle. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does certificate lifecycle solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          }
        ]
      },
      {
        "id": "c19_m4",
        "courseId": "c19",
        "title": "4. Mesh operations",
        "order": 4,
        "lessons": [
          {
            "id": "c19_m4_l1",
            "moduleId": "c19_m4",
            "title": "Telemetry & overhead",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.",
            "content": "# Telemetry & overhead\n\n## Learning goal\nUnderstand telemetry & overhead as part of Service Mesh: mesh operations.\n\n## Core concepts\nDebug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.\n\n## Topics in this module\n- Telemetry & overhead\n- Failure isolation\n- Mesh capstone\n\n## Guided practice\nUse a local training architecture to document one route failure and one authorization denial without weakening shared policy.\n\nFor this topic, focus your notes on **Telemetry & overhead**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for telemetry & overhead. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does telemetry & overhead solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m4_l2",
            "moduleId": "c19_m4",
            "title": "Failure isolation",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.",
            "content": "# Failure isolation\n\n## Learning goal\nUnderstand failure isolation as part of Service Mesh: mesh operations.\n\n## Core concepts\nDebug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.\n\n## Topics in this module\n- Telemetry & overhead\n- Failure isolation\n- Mesh capstone\n\n## Guided practice\nUse a local training architecture to document one route failure and one authorization denial without weakening shared policy.\n\nFor this topic, focus your notes on **Failure isolation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for failure isolation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does failure isolation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          },
          {
            "id": "c19_m4_l3",
            "moduleId": "c19_m4",
            "title": "Mesh capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Debug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.",
            "content": "# Mesh capstone\n\n## Learning goal\nUnderstand mesh capstone as part of Service Mesh: mesh operations.\n\n## Core concepts\nDebug application, proxy and control-plane state independently. A mesh does not replace application observability or sound network design.\n\n## Topics in this module\n- Telemetry & overhead\n- Failure isolation\n- Mesh capstone\n\n## Guided practice\nUse a local training architecture to document one route failure and one authorization denial without weakening shared policy.\n\nFor this topic, focus your notes on **Mesh capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for mesh capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does mesh capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[Service Mesh documentation](https://istio.io/latest/docs/concepts/)\n"
          }
        ]
      }
    ]
  },
  {
    "id": "c20",
    "title": "SRE Concepts",
    "description": "SRE Concepts for DevOps engineers: reliability objectives, operational readiness, learning & automation, reliability engineering. Includes module outlines, starter study notes and scoped practice goals.",
    "instructorId": "u2",
    "instructorName": "Mark Chen",
    "duration": "4 hours",
    "category": "Reliability",
    "level": "advanced",
    "enrolledCount": 0,
    "completionRate": 0,
    "tags": [
      "SRE Concepts",
      "Reliability",
      "DevOps"
    ],
    "createdAt": "2026-11-13",
    "isPublished": true,
    "modules": [
      {
        "id": "c20_m1",
        "courseId": "c20",
        "title": "1. Reliability objectives",
        "order": 1,
        "lessons": [
          {
            "id": "c20_m1_l1",
            "moduleId": "c20_m1",
            "title": "SLIs & SLOs",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.",
            "content": "# SLIs & SLOs\n\n## Learning goal\nUnderstand slis & slos as part of SRE Concepts: reliability objectives.\n\n## Core concepts\nChoose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.\n\n## Topics in this module\n- SLIs & SLOs\n- Error budgets\n- User journeys\n\n## Guided practice\nDefine a request-success SLI and SLO for a sample user journey, including good/total event definitions.\n\nFor this topic, focus your notes on **SLIs & SLOs**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for slis & slos. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does slis & slos solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m1_l2",
            "moduleId": "c20_m1",
            "title": "Error budgets",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.",
            "content": "# Error budgets\n\n## Learning goal\nUnderstand error budgets as part of SRE Concepts: reliability objectives.\n\n## Core concepts\nChoose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.\n\n## Topics in this module\n- SLIs & SLOs\n- Error budgets\n- User journeys\n\n## Guided practice\nDefine a request-success SLI and SLO for a sample user journey, including good/total event definitions.\n\nFor this topic, focus your notes on **Error budgets**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for error budgets. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does error budgets solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m1_l3",
            "moduleId": "c20_m1",
            "title": "User journeys",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Choose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.",
            "content": "# User journeys\n\n## Learning goal\nUnderstand user journeys as part of SRE Concepts: reliability objectives.\n\n## Core concepts\nChoose indicators that represent user outcomes and define a measurable objective over a stated window. Reliability targets are deliberate tradeoffs.\n\n## Topics in this module\n- SLIs & SLOs\n- Error budgets\n- User journeys\n\n## Guided practice\nDefine a request-success SLI and SLO for a sample user journey, including good/total event definitions.\n\nFor this topic, focus your notes on **User journeys**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for user journeys. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does user journeys solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          }
        ]
      },
      {
        "id": "c20_m2",
        "courseId": "c20",
        "title": "2. Operational readiness",
        "order": 2,
        "lessons": [
          {
            "id": "c20_m2_l1",
            "moduleId": "c20_m2",
            "title": "On-call & escalation",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.",
            "content": "# On-call & escalation\n\n## Learning goal\nUnderstand on-call & escalation as part of SRE Concepts: operational readiness.\n\n## Core concepts\nAn operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.\n\n## Topics in this module\n- On-call & escalation\n- Runbooks & incident roles\n- Alert quality\n\n## Guided practice\nWrite a small incident response plan with incident lead, communications and technical investigation roles.\n\nFor this topic, focus your notes on **On-call & escalation**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for on-call & escalation. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does on-call & escalation solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m2_l2",
            "moduleId": "c20_m2",
            "title": "Runbooks & incident roles",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.",
            "content": "# Runbooks & incident roles\n\n## Learning goal\nUnderstand runbooks & incident roles as part of SRE Concepts: operational readiness.\n\n## Core concepts\nAn operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.\n\n## Topics in this module\n- On-call & escalation\n- Runbooks & incident roles\n- Alert quality\n\n## Guided practice\nWrite a small incident response plan with incident lead, communications and technical investigation roles.\n\nFor this topic, focus your notes on **Runbooks & incident roles**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for runbooks & incident roles. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does runbooks & incident roles solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m2_l3",
            "moduleId": "c20_m2",
            "title": "Alert quality",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "An operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.",
            "content": "# Alert quality\n\n## Learning goal\nUnderstand alert quality as part of SRE Concepts: operational readiness.\n\n## Core concepts\nAn operational plan needs ownership, communication paths and actions supported by evidence. Not every warning deserves a page.\n\n## Topics in this module\n- On-call & escalation\n- Runbooks & incident roles\n- Alert quality\n\n## Guided practice\nWrite a small incident response plan with incident lead, communications and technical investigation roles.\n\nFor this topic, focus your notes on **Alert quality**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for alert quality. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does alert quality solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          }
        ]
      },
      {
        "id": "c20_m3",
        "courseId": "c20",
        "title": "3. Learning & automation",
        "order": 3,
        "lessons": [
          {
            "id": "c20_m3_l1",
            "moduleId": "c20_m3",
            "title": "Toil reduction",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.",
            "content": "# Toil reduction\n\n## Learning goal\nUnderstand toil reduction as part of SRE Concepts: learning & automation.\n\n## Core concepts\nReduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.\n\n## Topics in this module\n- Toil reduction\n- Blameless postmortems\n- Capacity & resilience\n\n## Guided practice\nDraft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.\n\nFor this topic, focus your notes on **Toil reduction**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for toil reduction. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does toil reduction solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m3_l2",
            "moduleId": "c20_m3",
            "title": "Blameless postmortems",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.",
            "content": "# Blameless postmortems\n\n## Learning goal\nUnderstand blameless postmortems as part of SRE Concepts: learning & automation.\n\n## Core concepts\nReduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.\n\n## Topics in this module\n- Toil reduction\n- Blameless postmortems\n- Capacity & resilience\n\n## Guided practice\nDraft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.\n\nFor this topic, focus your notes on **Blameless postmortems**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for blameless postmortems. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does blameless postmortems solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m3_l3",
            "moduleId": "c20_m3",
            "title": "Capacity & resilience",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Reduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.",
            "content": "# Capacity & resilience\n\n## Learning goal\nUnderstand capacity & resilience as part of SRE Concepts: learning & automation.\n\n## Core concepts\nReduce repetitive manual work while preserving reliability. Learn from incidents through contributing factors and verified follow-up actions.\n\n## Topics in this module\n- Toil reduction\n- Blameless postmortems\n- Capacity & resilience\n\n## Guided practice\nDraft a postmortem from a synthetic outage and choose one measurable toil-reduction improvement.\n\nFor this topic, focus your notes on **Capacity & resilience**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for capacity & resilience. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does capacity & resilience solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          }
        ]
      },
      {
        "id": "c20_m4",
        "courseId": "c20",
        "title": "4. Reliability engineering",
        "order": 4,
        "lessons": [
          {
            "id": "c20_m4_l1",
            "moduleId": "c20_m4",
            "title": "Change risk & rollback",
            "type": "exercise",
            "duration": "20 min",
            "order": 1,
            "isCompleted": false,
            "description": "Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.",
            "content": "# Change risk & rollback\n\n## Learning goal\nUnderstand change risk & rollback as part of SRE Concepts: reliability engineering.\n\n## Core concepts\nRelease risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.\n\n## Topics in this module\n- Change risk & rollback\n- Recovery exercises\n- SRE capstone\n\n## Guided practice\nTabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.\n\nFor this topic, focus your notes on **Change risk & rollback**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for change risk & rollback. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does change risk & rollback solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m4_l2",
            "moduleId": "c20_m4",
            "title": "Recovery exercises",
            "type": "exercise",
            "duration": "20 min",
            "order": 2,
            "isCompleted": false,
            "description": "Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.",
            "content": "# Recovery exercises\n\n## Learning goal\nUnderstand recovery exercises as part of SRE Concepts: reliability engineering.\n\n## Core concepts\nRelease risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.\n\n## Topics in this module\n- Change risk & rollback\n- Recovery exercises\n- SRE capstone\n\n## Guided practice\nTabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.\n\nFor this topic, focus your notes on **Recovery exercises**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for recovery exercises. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does recovery exercises solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          },
          {
            "id": "c20_m4_l3",
            "moduleId": "c20_m4",
            "title": "SRE capstone",
            "type": "exercise",
            "duration": "20 min",
            "order": 3,
            "isCompleted": false,
            "description": "Release risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.",
            "content": "# SRE capstone\n\n## Learning goal\nUnderstand sre capstone as part of SRE Concepts: reliability engineering.\n\n## Core concepts\nRelease risk, capacity, recovery and dependency behavior shape reliability beyond a single uptime number.\n\n## Topics in this module\n- Change risk & rollback\n- Recovery exercises\n- SRE capstone\n\n## Guided practice\nTabletop an outage with a stated SLO, evidence timeline, mitigation, rollback and recovery validation.\n\nFor this topic, focus your notes on **SRE capstone**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.\n\n## Verify your result\nRecord the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for sre capstone. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.\n\n## Review\n1. What problem does sre capstone solve in this workflow?\n2. Which evidence would confirm the intended behavior?\n3. What assumption would you check before making a change?\n\n## Official reference\n[SRE Concepts documentation](https://sre.google/sre-book/table-of-contents/)\n"
          }
        ]
      }
    ]
  }
];

export const devopsCourses: Course[] = rawDevopsCourses.map(course => ({
  ...course,
  modules: course.modules.map((module, index) => ({
    ...module,
    order: index + 1,
    title: module.title.replace(/^\d+[.)]\s*/, ''),
    lessons: module.lessons.map((lesson, index) => ({ ...lesson, order: index + 1 }))
  }))
}));

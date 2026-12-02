# DevOps Bible plan

The supplied Linux checklist contains **400 topic entries in 24 domains**. Keep each domain number, name, order and topic spelling, including repeated topics in different domains. The appended learning map repeats the domain index.

## Proposed levels and link coverage

The levels preserve the supplied order. Candidate sources identify where to look for a match. Per-topic verification and Coming soon totals are pending.

| # | Domain | Level | Topics | Candidate existing course content |
|---:|---|---|---:|---|
| 1 | Linux Fundamentals | Basics | 11 | Basics, Commands, Boot and Environment Variables |
| 2 | File System Management | Basics | 15 | Files and File Systems |
| 3 | Disk Management and Storage | Basics | 22 | Disks, Swap and LVM |
| 4 | Process Management | Basics | 25 | Processes and Monitoring |
| 5 | CPU Management | Core | 15 | Kernel and Monitoring |
| 6 | Memory Management | Core | 15 | Kernel, Swap and Monitoring |
| 7 | Linux Networking | Core | 30 | Networking and Firewall |
| 8 | User and Group Management | Core | 25 | Users and Groups |
| 9 | Permissions and Access Control | Core | 15 | Permissions and Security |
| 10 | Package Management | Core | 14 | Packages |
| 11 | Service and Daemon Management | Core | 14 | Services |
| 12 | Boot Process and Kernel Management | Core | 18 | Boot and Kernel |
| 13 | Log Management and Monitoring | Core | 16 | Logs and Text Processing |
| 14 | Linux Security | Core | 19 | Security, SSH and Firewall |
| 15 | Shell Scripting and Automation | Core | 24 | Scripting, Text Processing and Automation |
| 16 | Scheduling and Task Automation | Core | 10 | Scheduling |
| 17 | Linux Storage and Advanced Filesystems | Advanced | 16 | File Systems and LVM |
| 18 | Linux Performance Troubleshooting | Advanced | 18 | Troubleshooting and Monitoring |
| 19 | SSH and Remote Administration | Advanced | 13 | SSH and Remote Access |
| 20 | Backup and Recovery | Advanced | 13 | Backup and Restore |
| 21 | Linux Kernel and Advanced Concepts | Advanced | 13 | Kernel, Namespaces and cgroups |
| 22 | Linux Containers and DevOps | Advanced | 11 | Containers, Namespaces and cgroups |
| 23 | Linux Networking and Server Administration – Advanced | Advanced | 13 | Networking and Web Servers |
| 24 | Production Server Administration | Advanced | 15 | Troubleshooting, Automation and Security |

For each topic, verify that the linked lesson step, theory page, lab objective, project milestone or quiz explicitly teaches or assesses it. A topic with no verified route shows **Coming soon**. Record confirmed links and gaps by domain during implementation.

## Suggestions for approval

- Clarify whether CentOS refers to CentOS Stream or an older CentOS Linux release.
- Review the platform and compatibility context for YUM, netstat and Teaming.
- Check coverage for disk quotas, Btrfs, smem, fio, policy-based routing and NTP before assigning links.
- Consider IPv6 and log retention policy as optional syllabus additions in a future revision.

## Implementation and verification

1. After approval, create one course-indexed syllabus data file, the Linux-only header tab between Dashboard and Learn, the overview and domain 1. Check the four requested widths, show screenshots and wait.
2. After pilot approval, finish domains 2–24 with verified links. Implement search, filters, the domain drawer and print layout. Keep completion in separate browser storage with a confirmed reset.
3. Test exact topic text and order and verify all linked destinations. Run Playwright on all 25 routes at 1440, 1280, 1024 and 390 pixels in both themes. Cover refresh, Back, keyboard access, progress, print, overflow and console errors. Record the unit-test baseline and build to temporary output.

## Resume

Awaiting plan approval. The next checkpoint is the overview and Linux Fundamentals pilot.

## Linux Fundamentals pilot

Linux is course 1 in the syllabus data. The overview contains all 24 domain cards and the source-order test checks all 400 entries. The first domain presents 11 topics, including 10 with Theory links and one Coming soon entry (CLI vs GUI). Topic link reviews for domains 2–24 remain pending. The Linux distributions link teaches distribution families with several of the listed examples. Full coverage of each listed distribution is still pending.

Playwright opened the overview and Fundamentals at 1440, 1280, 1024 and 390 pixels in light and dark, checked horizontal overflow, opened the mobile domain drawer and followed each pilot link. A separate run checked that a Done checkbox stayed checked on reload. All 1135 tests passed and the production build succeeded. Full header fit, printing and remaining domain content are still subject to the rollout verification.

Review the overview and Fundamentals screenshots before continuing with the complete coverage pass, syllabus search and filters.

## Course 2 · Networking

Added the supplied **30 domains and 491 topic entries**, in their original order.
The proposed level bands are Basics 1–7, Core 8–16 and Advanced 17–30.
The existing Bible header opens the Linux overview, where Networking is available
from the course selector. Each Networking domain has its own URL and checklist.
Networking links are pending topic-by-topic verification. Until then, its topics
show Coming soon. No syllabus entries were added or removed.

## Course 3 · Git & GitHub

Added all **25 domains and 376 topic entries**, including commands, in the supplied
order. Level bands are Basics 1–5, Core 6–17 and Advanced 18–25. Progress is stored
separately from the earlier courses. Topics show Coming soon pending verification
of their learning links.

## Course 4 · Shell Scripting

Added **25 domains and 409 topic entries** in source order. Level bands are Basics
1–5, Core 6–17 and Advanced 18–25. Checklist progress is stored separately.
Topic links remain pending verification and display Coming soon.

## Course 5 · Python for DevOps

Added **30 domains and 480 topic entries** in source order. Level bands are Basics
1–8, Core 9–21 and Advanced 22–30. Checklist progress is stored separately.
Topic links remain pending verification and display Coming soon.

## Course 6 · CI/CD

Added **30 domains and 472 topic entries** in source order. Level bands are Basics
1–7, Core 8–18 and Advanced 19–30. Checklist progress is stored separately.
Topic links remain pending verification and display Coming soon.

## Course 7 · Docker

Added **30 domains and 446 checklist entries**, with the original notes and all five
project headings. Level bands are Basics 1–7, Core 8–19 and Advanced 20–30.
Checklist progress is stored separately. Topics show Coming soon pending link review.

## Course 8 · Docker Compose

Added 30 domains and 405 checklist entries with command purposes, the Compose
example and five project groups. Level bands are Basics 1–7, Core 8–19 and
Advanced 20–30. Topic links await verification.

## Course 9 · Kubernetes

Added 35 domains and 570 checklist entries, with the overview, command purposes
and six project groups. Level bands are Basics 1–8, Core 9–23 and Advanced 24–35.
The syllabus is text only. Standalone image credit lines were omitted. Topic links
await verification.

## Course 10 · Helm

Added 30 domains and 475 checklist entries, with the overview, command purposes,
chart directory examples and six project groups. Level bands are Basics 1–8,
Core 9–23 and Advanced 24–30. Standalone image credits were omitted for the text-only
syllabus. Topic links await verification.

## Course 11 · AWS

Added all 40 domains and 879 checklist entries, with the supplied introduction
and eight project groups. Level bands are Basics 1–8, Core 9–27 and Advanced
28–40. Topic links await verification.

## Course 12 · Terraform

Added all 40 domains and 736 checklist entries, including command purposes,
the project directory example and eight project groups. Level bands are Basics
1–8, Core 9–27 and Advanced 28–40. Standalone image credit lines were omitted
for the text-only syllabus. Topic links await verification.

## Course 13 · Ansible

Added 40 domains and 731 checklist entries, with inventory and playbook
examples, module descriptions and eight project groups. Level bands are Basics
1–8, Core 9–27 and Advanced 28–40. Standalone image credits were omitted for
the text-only syllabus. Topic links await verification.

## Course 14 · Monitoring and Observability

Added 40 domains and 787 checklist entries, with exporter descriptions, Linux
command references, PromQL examples and 8 project groups. Level bands are
Basics 1–8, Core 9–27 and Advanced 28–40. Standalone image credits were omitted
for the text-only syllabus. Topic links await verification.

## Course 15 · Logging and Distributed Tracing

Added 40 domains and 825 checklist entries in source order. The Logging and
Distributed Tracing part headings mark their first domains. Command, API and
LogQL examples and eight project groups are preserved. Level bands are Basics
1–8, Core 9–27 and Advanced 28–40. Topic links await verification.

## Course 16 · DevSecOps, Security and Secrets Management

Added 45 domains and 984 checklist items in source order. The eight part
headings, cloud-provider groups, command examples, tool references and eight
projects are preserved. Level bands are Basics 1–8, Core 9–32 and Advanced
33–45. Topic links await verification.

## Course 17 · Performance Testing

Added 25 domains and 449 checklist items, including 10 projects with their
implementation descriptions. Preserved tool descriptions, command references and
the CI/CD pipeline example. Level bands are Basics 1–6, Core 7–19 and Advanced
20–25. Standalone image credits and link labels without URLs were omitted.
Topic links await verification.

## Course 18 · GitOps

Added 27 domains and 467 checklist entries, including 13 projects. Preserved
the repository tree, Argo CD Application manifest, and tool descriptions.
Level bands are Basics 1–6, Core 7–19 and Advanced 20–27. Standalone image
credits and documentation labels without URLs were omitted. Topic links
await verification.

## Course 19 · Service Mesh

Added all 32 domains and 640 checklist items in source order. Preserved the
Jaeger, Kiali and cloud-provider groups, documentation references, and
troubleshooting commands. Level bands are Basics 1–8, Core 9–24 and Advanced
25–32. Topic links await verification.

## Course 20 · Chaos Engineering

Added 32 domains and 670 checklist items in source order. Preserved the
tool comparison, command references, cloud-provider groups and guidance on
testing in disposable environments. Level bands are Basics 1–8, Core 9–24
and Advanced 25–32. Topic links await verification.

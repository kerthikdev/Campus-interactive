// Provider-verified summaries, checked 15 November 2026. Full objectives remain with each issuer.
export type CertificationDomain={id:string;title:string;weight:string;skills:string};
export type Certification={id:string;name:string;issuer:string;examCode:string;priority:'core'|'optional'|'advanced';level:string;officialUrl:string;syllabusUrl:string;overview:string;required:string;recommended:string;format:string;domains:CertificationDomain[];updateNotice:string;extraLinks:{label:string;url:string}[];checkedAt:string};
export const certificationCheckedAt='2026-11-15';
export const certifications:Certification[]=[
  {
    "id": "lfcs",
    "name": "Linux Foundation Certified System Administrator",
    "issuer": "Linux Foundation",
    "examCode": "LFCS",
    "priority": "core",
    "level": "Intermediate",
    "officialUrl": "https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/",
    "overview": "A distribution-neutral Linux administration credential. Choose this or RHCSA as your Linux exam target.",
    "required": "No formal prerequisites.",
    "recommended": "Practise administering and recovering a Linux lab independently.",
    "format": "Proctored, practical command-line exam",
    "domains": [
      {
        "id": "lfcs-1",
        "title": "Operations and deployment",
        "weight": "25%",
        "skills": "Processes, services, packages, scheduled work, recovery, containers and SELinux."
      },
      {
        "id": "lfcs-2",
        "title": "Networking",
        "weight": "25%",
        "skills": "IP configuration, name resolution, SSH, routing, packet rules and traffic distribution."
      },
      {
        "id": "lfcs-3",
        "title": "Storage",
        "weight": "20%",
        "skills": "Logical volumes, filesystems, swap, remote storage and troubleshooting."
      },
      {
        "id": "lfcs-4",
        "title": "Essential terminal skills",
        "weight": "20%",
        "skills": "Git basics, service diagnostics, performance constraints and certificates."
      },
      {
        "id": "lfcs-5",
        "title": "Users, groups and access",
        "weight": "10%",
        "skills": "Local identities, profiles, resource limits, ACLs and directory integration."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "rhcsa",
    "name": "Red Hat Certified System Administrator",
    "issuer": "Red Hat",
    "examCode": "EX200",
    "priority": "core",
    "level": "Intermediate",
    "officialUrl": "https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam",
    "syllabusUrl": "https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam",
    "overview": "The Red Hat Linux alternative to LFCS. Its published objectives explicitly include simple shell scripts.",
    "required": "Review the provider prerequisites; comparable administration experience can replace listed preparation courses.",
    "recommended": "Use the RHEL version named on the exam page and practise persistent configurations.",
    "format": "Practical systems-administration exam",
    "domains": [
      {
        "id": "rhcsa-1",
        "title": "Shell tools and software",
        "weight": "",
        "skills": "Redirection, text processing, SSH, archives, RPM repositories and packages."
      },
      {
        "id": "rhcsa-2",
        "title": "Simple scripts",
        "weight": "",
        "skills": "Conditions, loops, positional inputs and command output."
      },
      {
        "id": "rhcsa-3",
        "title": "Running systems",
        "weight": "",
        "skills": "Boot targets, processes, tuning, journals and service control."
      },
      {
        "id": "rhcsa-4",
        "title": "Storage and filesystems",
        "weight": "",
        "skills": "Partitions, logical volumes, mounting, NFS and permissions."
      },
      {
        "id": "rhcsa-5",
        "title": "System deployment and networking",
        "weight": "",
        "skills": "Scheduling, service startup, time, addresses and hostname resolution."
      },
      {
        "id": "rhcsa-6",
        "title": "Identity and security",
        "weight": "",
        "skills": "Accounts, privileged access, firewalls, SSH keys and SELinux."
      }
    ],
    "updateNotice": "The official EX200 page currently names RHEL 10; older RHEL 9 course notes need a version-gap review.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "ccna",
    "name": "Cisco Certified Network Associate",
    "issuer": "Cisco",
    "examCode": "200-301 v1.1",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html",
    "syllabusUrl": "https://learningnetwork.cisco.com/s/ccna-exam-topics",
    "overview": "Useful for network-heavy DevOps roles; broader than everyday Linux networking.",
    "required": "Check Cisco registration policies.",
    "recommended": "Practise subnetting, switching and routing before exam preparation.",
    "format": "Networking knowledge and practical question formats",
    "domains": [
      {
        "id": "ccna-1",
        "title": "Network foundations",
        "weight": "20%",
        "skills": "Components, addressing, transport protocols and virtualization."
      },
      {
        "id": "ccna-2",
        "title": "Network access",
        "weight": "20%",
        "skills": "VLANs, trunks, switching, discovery and wireless access."
      },
      {
        "id": "ccna-3",
        "title": "IP connectivity",
        "weight": "25%",
        "skills": "Routing decisions, static routes and OSPF."
      },
      {
        "id": "ccna-4",
        "title": "IP services",
        "weight": "10%",
        "skills": "NAT, DHCP, DNS, time, logging and management access."
      },
      {
        "id": "ccna-5",
        "title": "Security basics",
        "weight": "15%",
        "skills": "Device access, ACLs, Layer 2 protection and wireless security."
      },
      {
        "id": "ccna-6",
        "title": "Automation concepts",
        "weight": "10%",
        "skills": "Controllers, APIs, structured data and infrastructure tooling."
      }
    ],
    "updateNotice": "Cisco lists v1.1 through 2 February 2027 and v2.0 from 3 February 2027. Select the blueprint for your exam date.",
    "extraLinks": [
      {
        "label": "Upcoming CCNA v2.0 topics",
        "url": "https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf"
      }
    ],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "github-foundations",
    "name": "GitHub Foundations",
    "issuer": "GitHub / Microsoft Learn",
    "examCode": "GH-900",
    "priority": "optional",
    "level": "Beginner",
    "officialUrl": "https://learn.microsoft.com/en-us/credentials/certifications/github-foundations/",
    "syllabusUrl": "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-900",
    "overview": "Optional evidence of Git and GitHub collaboration knowledge. Useful early in a learning journey.",
    "required": "No prerequisite credential listed in the study guide.",
    "recommended": "Use branches, commits, pull requests and issue tracking in a real repository.",
    "format": "Proctored certification exam",
    "domains": [
      {
        "id": "github-foundations-1",
        "title": "Git and GitHub foundations",
        "weight": "25–30%",
        "skills": "Version control, repository concepts and collaboration workflow."
      },
      {
        "id": "github-foundations-2",
        "title": "Repository work",
        "weight": "10–15%",
        "skills": "Repository structure, files, templates and insights."
      },
      {
        "id": "github-foundations-3",
        "title": "Collaboration",
        "weight": "10–15%",
        "skills": "Issues, pull requests, reviews and discussions."
      },
      {
        "id": "github-foundations-4",
        "title": "Development practices",
        "weight": "10–15%",
        "skills": "Actions, environments and development tools."
      },
      {
        "id": "github-foundations-5",
        "title": "Project coordination",
        "weight": "5–10%",
        "skills": "Projects and planning features."
      },
      {
        "id": "github-foundations-6",
        "title": "Security and administration",
        "weight": "10–15%",
        "skills": "Access, privacy and platform administration."
      },
      {
        "id": "github-foundations-7",
        "title": "Community participation",
        "weight": "5–10%",
        "skills": "Open-source contribution and community practices."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "pcap",
    "name": "PCAP – Certified Associate Python Programmer",
    "issuer": "Python Institute",
    "examCode": "PCAP-31-04",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://pythoninstitute.org/pcap",
    "syllabusUrl": "https://pythoninstitute.org/pcap-exam-syllabus",
    "overview": "Optional programming credential. Supplement its Python syllabus with API and operations automation projects.",
    "required": "Follow the provider exam policies; entry-level Python knowledge is expected.",
    "recommended": "Be comfortable with functions, collections, control flow and intermediate code analysis.",
    "format": "Programming knowledge and code-analysis exam",
    "domains": [
      {
        "id": "pcap-1",
        "title": "Modules and packages",
        "weight": "12%",
        "skills": "Import behavior, namespaces, package structure and dependencies."
      },
      {
        "id": "pcap-2",
        "title": "Exception handling",
        "weight": "12%",
        "skills": "Handling errors and defining application exceptions."
      },
      {
        "id": "pcap-3",
        "title": "String processing",
        "weight": "9.5%",
        "skills": "Text operations, searching and character behavior."
      },
      {
        "id": "pcap-4",
        "title": "Object-oriented design",
        "weight": "28.5%",
        "skills": "Classes, objects, inheritance and method behavior."
      },
      {
        "id": "pcap-5",
        "title": "Advanced constructs and I/O",
        "weight": "24%",
        "skills": "Iterators, comprehensions, files and filesystem operations."
      },
      {
        "id": "pcap-6",
        "title": "Development quality and assistance",
        "weight": "14%",
        "skills": "Tests, debugging, collaboration and responsible AI-assisted development."
      }
    ],
    "updateNotice": "The official syllabus is PCAP-31-04, blueprint 1.5, revised 2 November 2026. Verify the version you book.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "github-actions",
    "name": "GitHub Actions",
    "issuer": "GitHub / Microsoft Learn",
    "examCode": "GH-200",
    "priority": "optional",
    "level": "Intermediate",
    "officialUrl": "https://learn.microsoft.com/en-us/credentials/certifications/github-actions/",
    "syllabusUrl": "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-200",
    "overview": "A focused CI/CD credential for teams that deliver through GitHub Actions.",
    "required": "No formal prerequisite credential listed by GitHub.",
    "recommended": "Build and troubleshoot workflows, reusable actions and secure deployment automation.",
    "format": "Proctored certification exam",
    "domains": [
      {
        "id": "github-actions-1",
        "title": "Workflow authoring",
        "weight": "20–25%",
        "skills": "Triggers, jobs, dependencies, variables and reusable workflows."
      },
      {
        "id": "github-actions-2",
        "title": "Workflow use and diagnosis",
        "weight": "15–20%",
        "skills": "Logs, failures, artifacts and operational troubleshooting."
      },
      {
        "id": "github-actions-3",
        "title": "Action development",
        "weight": "15–20%",
        "skills": "Build, maintain and distribute reusable actions."
      },
      {
        "id": "github-actions-4",
        "title": "Enterprise operation",
        "weight": "20–25%",
        "skills": "Runners, organizational policies and management at scale."
      },
      {
        "id": "github-actions-5",
        "title": "Security and efficiency",
        "weight": "10–15%",
        "skills": "Permissions, secret handling and resource optimization."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "dca",
    "name": "Docker Certified Associate",
    "issuer": "Mirantis / Docker Enterprise Platform Business",
    "examCode": "DCA",
    "priority": "optional",
    "level": "Intermediate",
    "officialUrl": "https://training.mirantis.com/certification/dca-certification-exam/",
    "syllabusUrl": "https://a.storyblok.com/f/146871/x/2001ce939c/docker-study-guide_v1-5-jan-2025.pdf",
    "overview": "An enterprise-oriented Docker credential listed by Mirantis. Its scope includes Swarm and enterprise components beyond local Docker usage.",
    "required": "Review the Mirantis candidate requirements.",
    "recommended": "The provider recommends roughly six to twelve months of Docker experience, including enterprise exposure.",
    "format": "Multiple-choice and discrete-option questions",
    "domains": [
      {
        "id": "dca-1",
        "title": "Orchestrated deployments",
        "weight": "25%",
        "skills": "Swarm services, cluster behavior and Compose-based stack files."
      },
      {
        "id": "dca-2",
        "title": "Images and registries",
        "weight": "20%",
        "skills": "Dockerfiles, layers, image lifecycle and registry workflows."
      },
      {
        "id": "dca-3",
        "title": "Installation and setup",
        "weight": "15%",
        "skills": "Engine configuration, maintenance and troubleshooting."
      },
      {
        "id": "dca-4",
        "title": "Container networking",
        "weight": "15%",
        "skills": "Networks, discovery, routing and published ports."
      },
      {
        "id": "dca-5",
        "title": "Container security",
        "weight": "15%",
        "skills": "Trust, access controls and secure operation."
      },
      {
        "id": "dca-6",
        "title": "Persistent data",
        "weight": "10%",
        "skills": "Volumes, storage drivers and data management."
      }
    ],
    "updateNotice": "Guide version 1.5 (January 2025). Confirm scheduling and enterprise scope with Mirantis before choosing this exam.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "cka",
    "name": "Certified Kubernetes Administrator",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "CKA",
    "priority": "core",
    "level": "Intermediate",
    "officialUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/",
    "overview": "A practical cluster-operations target for Kubernetes-focused DevOps engineers.",
    "required": "No formal prerequisite certification listed.",
    "recommended": "Linux, networking, containers and repeatable cluster troubleshooting.",
    "format": "Proctored, practical Kubernetes exam",
    "domains": [
      {
        "id": "cka-1",
        "title": "Cluster architecture and lifecycle",
        "weight": "25%",
        "skills": "RBAC, kubeadm, high availability, upgrades, Helm, Kustomize and operators."
      },
      {
        "id": "cka-2",
        "title": "Workloads and placement",
        "weight": "15%",
        "skills": "Deployments, rollout recovery, scaling, configuration and scheduling."
      },
      {
        "id": "cka-3",
        "title": "Services and connectivity",
        "weight": "20%",
        "skills": "Service exposure, network policies, DNS and ingress/gateway behavior."
      },
      {
        "id": "cka-4",
        "title": "Persistent storage",
        "weight": "10%",
        "skills": "Volumes, claims, classes and provisioning."
      },
      {
        "id": "cka-5",
        "title": "Diagnosis and recovery",
        "weight": "30%",
        "skills": "Cluster, node, application and network troubleshooting."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "ckad",
    "name": "Certified Kubernetes Application Developer",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "CKAD",
    "priority": "optional",
    "level": "Intermediate",
    "officialUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/",
    "overview": "The application-delivery alternative to CKA; prioritize it when your role deploys workloads more than it administers clusters.",
    "required": "No prerequisite credential listed; container and microservice knowledge is assumed.",
    "recommended": "Practise writing and debugging application resource definitions.",
    "format": "Proctored, practical Kubernetes exam",
    "domains": [
      {
        "id": "ckad-1",
        "title": "Application design and images",
        "weight": "20%",
        "skills": "Images, workload resources, multi-container patterns and volumes."
      },
      {
        "id": "ckad-2",
        "title": "Application delivery",
        "weight": "20%",
        "skills": "Deployment strategies, rollout updates, Helm and Kustomize."
      },
      {
        "id": "ckad-3",
        "title": "Application maintenance",
        "weight": "15%",
        "skills": "Probes, logs, diagnostics and API changes."
      },
      {
        "id": "ckad-4",
        "title": "Configuration and protection",
        "weight": "25%",
        "skills": "Resource constraints, service accounts, secrets and security contexts."
      },
      {
        "id": "ckad-5",
        "title": "Service access",
        "weight": "20%",
        "skills": "Services, ingress and network-policy behavior."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "aws-saa",
    "name": "AWS Certified Solutions Architect – Associate",
    "issuer": "AWS",
    "examCode": "SAA-C03",
    "priority": "core",
    "level": "Associate",
    "officialUrl": "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
    "syllabusUrl": "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
    "overview": "A cloud foundation target for the AWS track; learn architecture tradeoffs before advanced DevOps certification.",
    "required": "Check AWS candidate policies; no earlier certification is required by this guide.",
    "recommended": "AWS describes a target candidate with about one year designing AWS cloud solutions.",
    "format": "Multiple-choice and multiple-response exam",
    "domains": [
      {
        "id": "aws-saa-1",
        "title": "Secure solution design",
        "weight": "30%",
        "skills": "Identity boundaries, access control and protected workloads."
      },
      {
        "id": "aws-saa-2",
        "title": "Resilience design",
        "weight": "26%",
        "skills": "Recovery, availability and loosely coupled systems."
      },
      {
        "id": "aws-saa-3",
        "title": "Performance design",
        "weight": "24%",
        "skills": "Compute, storage, networking and data-service choices."
      },
      {
        "id": "aws-saa-4",
        "title": "Cost-aware design",
        "weight": "20%",
        "skills": "Select and operate appropriate resources efficiently."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "aws-devops",
    "name": "AWS Certified DevOps Engineer – Professional",
    "issuer": "AWS",
    "examCode": "DOP-C02",
    "priority": "advanced",
    "level": "Professional",
    "officialUrl": "https://aws.amazon.com/certification/certified-devops-engineer-professional/",
    "syllabusUrl": "https://docs.aws.amazon.com/aws-certification/latest/devops-engineer-professional-02.html",
    "overview": "An experienced-practitioner target that combines automated delivery with reliable AWS operations.",
    "required": "No earlier credential required by the exam guide; follow AWS candidate policies.",
    "recommended": "AWS targets two or more years operating AWS plus lifecycle and scripting experience.",
    "format": "Multiple-choice and multiple-response exam",
    "domains": [
      {
        "id": "aws-devops-1",
        "title": "Delivery lifecycle automation",
        "weight": "22%",
        "skills": "Build, test, artifact and deployment workflows."
      },
      {
        "id": "aws-devops-2",
        "title": "Configuration and infrastructure automation",
        "weight": "17%",
        "skills": "Repeatable infrastructure and managed configuration."
      },
      {
        "id": "aws-devops-3",
        "title": "Resilient cloud systems",
        "weight": "15%",
        "skills": "Availability, recovery and self-healing behavior."
      },
      {
        "id": "aws-devops-4",
        "title": "Observability operations",
        "weight": "15%",
        "skills": "Metrics, logs and operational visibility."
      },
      {
        "id": "aws-devops-5",
        "title": "Incident and event handling",
        "weight": "14%",
        "skills": "Detect, respond and recover using automated operations."
      },
      {
        "id": "aws-devops-6",
        "title": "Security and governance",
        "weight": "17%",
        "skills": "Access controls, compliance checks and automated protection."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "terraform",
    "name": "HashiCorp Certified: Terraform Associate",
    "issuer": "HashiCorp",
    "examCode": "004",
    "priority": "core",
    "level": "Associate",
    "officialUrl": "https://developer.hashicorp.com/certifications/terraform-associate",
    "syllabusUrl": "https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004",
    "overview": "A focused infrastructure-as-code credential for engineers using Terraform.",
    "required": "Basic terminal skills and cloud/on-premises architecture understanding.",
    "recommended": "Complete the objectives in a disposable lab; production experience helps.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "terraform-1",
        "title": "IaC concepts",
        "weight": "",
        "skills": "Why declarative infrastructure helps repeatability and multi-environment work."
      },
      {
        "id": "terraform-2",
        "title": "Terraform foundations",
        "weight": "",
        "skills": "Providers, configuration and the role of state."
      },
      {
        "id": "terraform-3",
        "title": "Core change workflow",
        "weight": "",
        "skills": "Initialize, validate, plan, apply, format and destroy."
      },
      {
        "id": "terraform-4",
        "title": "Configuration language",
        "weight": "",
        "skills": "Resources, data sources, values, expressions and sensitive inputs."
      },
      {
        "id": "terraform-5",
        "title": "Reusable modules",
        "weight": "",
        "skills": "Module sources, input scope and versioning."
      },
      {
        "id": "terraform-6",
        "title": "State operation",
        "weight": "",
        "skills": "Backends, locking and drift."
      },
      {
        "id": "terraform-7",
        "title": "Infrastructure maintenance",
        "weight": "",
        "skills": "Import, inspection and diagnostic logging."
      },
      {
        "id": "terraform-8",
        "title": "HCP Terraform",
        "weight": "",
        "skills": "Workspaces, projects, collaboration and governance."
      }
    ],
    "updateNotice": "Current provider listing is Associate 004. Use the 004 content list rather than older 003 preparation notes.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "ansible",
    "name": "Red Hat Certified Advanced System Administrator in Ansible",
    "issuer": "Red Hat",
    "examCode": "EX294",
    "priority": "optional",
    "level": "Intermediate",
    "officialUrl": "https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux",
    "syllabusUrl": "https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux",
    "overview": "A practical automation exam using Ansible Automation Platform. The current provider title differs from older RHCE-only references.",
    "required": "Review the current Red Hat candidate prerequisites and RHCSA-level task expectations.",
    "recommended": "Solid Linux administration and experience writing and running playbooks.",
    "format": "Practical automation exam",
    "domains": [
      {
        "id": "ansible-1",
        "title": "Ansible environment",
        "weight": "",
        "skills": "Configuration, inventories, managed nodes, SSH and privilege escalation."
      },
      {
        "id": "ansible-2",
        "title": "Playbook logic",
        "weight": "",
        "skills": "Facts, variables, loops, conditionals and error handling."
      },
      {
        "id": "ansible-3",
        "title": "Execution workflow",
        "weight": "",
        "skills": "Navigator/playbook operation, development containers and Git basics."
      },
      {
        "id": "ansible-4",
        "title": "Reusable content",
        "weight": "",
        "skills": "Roles, modules and collections."
      },
      {
        "id": "ansible-5",
        "title": "System automation",
        "weight": "",
        "skills": "Packages, services, users, storage, files and security."
      },
      {
        "id": "ansible-6",
        "title": "Managed configuration and secrets",
        "weight": "",
        "skills": "Templates and Ansible Vault-protected content."
      }
    ],
    "updateNotice": "Passing EX294 is not presented here as automatically earning every RHCE designation. Check the current Red Hat certification pathway and prerequisites.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "pca",
    "name": "Prometheus Certified Associate",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "PCA",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://training.linuxfoundation.org/certification/prometheus-certified-associate/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/prometheus-certified-associate/",
    "overview": "An observability specialization focused on Prometheus. Add Grafana dashboard practice for the full platform track.",
    "required": "No formal prerequisites listed.",
    "recommended": "Operate Prometheus and write useful queries and alerts.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "pca-1",
        "title": "Observability foundations",
        "weight": "18%",
        "skills": "Signal types, collection models, discovery and service objectives."
      },
      {
        "id": "pca-2",
        "title": "Prometheus operation",
        "weight": "20%",
        "skills": "Architecture, scrape configuration, labels and data representation."
      },
      {
        "id": "pca-3",
        "title": "Querying with PromQL",
        "weight": "28%",
        "skills": "Selection, rates, aggregation, operators and histograms."
      },
      {
        "id": "pca-4",
        "title": "Instrumentation",
        "weight": "16%",
        "skills": "Client libraries, exporters and metric design."
      },
      {
        "id": "pca-5",
        "title": "Alerts and dashboards",
        "weight": "18%",
        "skills": "Alert rules, Alertmanager and visualization basics."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "otca",
    "name": "OpenTelemetry Certified Associate",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "OTCA",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://training.linuxfoundation.org/certification/opentelemetry-certified-associate-otca/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/opentelemetry-certified-associate-otca/",
    "overview": "A direct match for vendor-neutral instrumentation and telemetry pipelines across logs, metrics and traces.",
    "required": "No formal prerequisites listed.",
    "recommended": "Instrument a small distributed application and operate a Collector pipeline.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "otca-1",
        "title": "Observability foundations",
        "weight": "18%",
        "skills": "Telemetry meaning, conventions and instrumentation outcomes."
      },
      {
        "id": "otca-2",
        "title": "API and SDK usage",
        "weight": "46%",
        "skills": "Signals, propagation, configuration, pipelines and extensions."
      },
      {
        "id": "otca-3",
        "title": "Collector operation",
        "weight": "26%",
        "skills": "Deployment, scaling, pipeline configuration and transformation."
      },
      {
        "id": "otca-4",
        "title": "Pipeline diagnosis",
        "weight": "10%",
        "skills": "Errors, schemas, context propagation and troubleshooting."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "vault",
    "name": "HashiCorp Certified: Vault Associate",
    "issuer": "HashiCorp",
    "examCode": "003",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://developer.hashicorp.com/certifications/vault-associate",
    "syllabusUrl": "https://developer.hashicorp.com/vault/tutorials/associate-cert-003/associate-review-003",
    "overview": "A secrets-management credential for security-conscious operations and automation roles.",
    "required": "Terminal skills, infrastructure understanding and security basics.",
    "recommended": "Practise short-lived credentials and least-privilege secret access in a lab.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "vault-1",
        "title": "Authentication",
        "weight": "",
        "skills": "Human and workload identities, methods and groups."
      },
      {
        "id": "vault-2",
        "title": "Policies",
        "weight": "",
        "skills": "Paths, capabilities and least-privilege rules."
      },
      {
        "id": "vault-3",
        "title": "Tokens",
        "weight": "",
        "skills": "Token types, lifecycle, accessors and time limits."
      },
      {
        "id": "vault-4",
        "title": "Leases",
        "weight": "",
        "skills": "Renewal and revocation."
      },
      {
        "id": "vault-5",
        "title": "Secret engines",
        "weight": "",
        "skills": "Static/dynamic secrets, wrapping and engine operation."
      },
      {
        "id": "vault-6",
        "title": "Encryption services",
        "weight": "",
        "skills": "Transit encryption and key rotation."
      },
      {
        "id": "vault-7",
        "title": "Core architecture",
        "weight": "",
        "skills": "Encryption boundaries and seal behavior."
      },
      {
        "id": "vault-8",
        "title": "Deployment design",
        "weight": "",
        "skills": "Storage, clustering, unsealing and replication."
      },
      {
        "id": "vault-9",
        "title": "Access integration",
        "weight": "",
        "skills": "Agent and Kubernetes secrets integration."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "cks",
    "name": "Certified Kubernetes Security Specialist",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "CKS",
    "priority": "advanced",
    "level": "Specialist",
    "officialUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/",
    "overview": "An advanced Kubernetes security target after administration experience.",
    "required": "You must have passed CKA before attempting CKS; verify current handbook rules.",
    "recommended": "Hands-on cluster hardening, workload isolation and incident investigation.",
    "format": "Proctored, practical Kubernetes security exam",
    "domains": [
      {
        "id": "cks-1",
        "title": "Secure cluster setup",
        "weight": "15%",
        "skills": "Policies, benchmarks, protected endpoints and verified binaries."
      },
      {
        "id": "cks-2",
        "title": "Cluster hardening",
        "weight": "15%",
        "skills": "RBAC, service accounts, API access and upgrades."
      },
      {
        "id": "cks-3",
        "title": "Host hardening",
        "weight": "10%",
        "skills": "Attack surface, least privilege and kernel controls."
      },
      {
        "id": "cks-4",
        "title": "Workload isolation",
        "weight": "20%",
        "skills": "Pod protection, secrets, tenancy and encrypted service traffic."
      },
      {
        "id": "cks-5",
        "title": "Supply-chain controls",
        "weight": "20%",
        "skills": "Minimal images, SBOMs, trusted registries and scanning."
      },
      {
        "id": "cks-6",
        "title": "Runtime detection",
        "weight": "20%",
        "skills": "Behavior, audit logs and investigation of suspicious workloads."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "ctpt",
    "name": "ISTQB Certified Tester Performance Testing",
    "issuer": "ISTQB",
    "examCode": "CT-PT",
    "priority": "optional",
    "level": "Specialist",
    "officialUrl": "https://www.istqb.org/certifications/certified-tester-performance-testing-ct-pt/",
    "syllabusUrl": "https://www.istqb.org/wp-content/uploads/2024/11/ISTQB-CT-PT_Syllabus_v1.0_2018.pdf",
    "overview": "A performance-testing specialization, especially relevant to test/performance engineering responsibilities. It is not a k6 product credential.",
    "required": "Certified Tester Foundation Level (CTFL) certificate is required.",
    "recommended": "Practical workload modeling, measurement and bottleneck analysis.",
    "format": "Specialist syllabus exam through an exam provider",
    "domains": [
      {
        "id": "ctpt-1",
        "title": "Performance concepts",
        "weight": "",
        "skills": "Load models, test types and common efficiency failures."
      },
      {
        "id": "ctpt-2",
        "title": "Measurement",
        "weight": "",
        "skills": "Metrics, aggregation and interpreting observed behavior."
      },
      {
        "id": "ctpt-3",
        "title": "Lifecycle and risk",
        "weight": "",
        "skills": "Architecture risks and where testing belongs in delivery."
      },
      {
        "id": "ctpt-4",
        "title": "Test activities",
        "weight": "",
        "skills": "Planning, design, implementation, execution and reporting."
      },
      {
        "id": "ctpt-5",
        "title": "Tool selection",
        "weight": "",
        "skills": "Capabilities, suitability and limits of performance tools."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "capa",
    "name": "Certified Argo Project Associate",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "CAPA",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://training.linuxfoundation.org/certification/certified-argo-project-associate-capa/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/certified-argo-project-associate-capa/",
    "overview": "The Argo-specific option for a track that includes Argo CD. Prepare the other Argo projects too.",
    "required": "No formal prerequisites listed.",
    "recommended": "Kubernetes, GitOps and practical Argo project usage.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "capa-1",
        "title": "Workflow execution",
        "weight": "36%",
        "skills": "Templates, DAGs, artifacts and processing jobs."
      },
      {
        "id": "capa-2",
        "title": "Argo CD delivery",
        "weight": "34%",
        "skills": "Applications, synchronization, reconciliation, Helm and Kustomize."
      },
      {
        "id": "capa-3",
        "title": "Progressive delivery",
        "weight": "18%",
        "skills": "Argo Rollouts strategies and analysis."
      },
      {
        "id": "capa-4",
        "title": "Event-driven automation",
        "weight": "12%",
        "skills": "Argo Events components and architecture."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "cgoa",
    "name": "Certified GitOps Associate",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "CGOA",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://training.linuxfoundation.org/certification/certified-gitops-associate-cgoa/",
    "syllabusUrl": "https://www.cncf.io/training/certification/cgoa/",
    "overview": "A broader GitOps concepts credential; choose it instead of CAPA when your goal is the operating model rather than Argo project depth.",
    "required": "Review provider candidate policies.",
    "recommended": "Git, Kubernetes and declarative delivery fundamentals.",
    "format": "Proctored, multiple-choice exam",
    "domains": [
      {
        "id": "cgoa-1",
        "title": "GitOps vocabulary",
        "weight": "20%",
        "skills": "Desired state and relevant delivery terminology."
      },
      {
        "id": "cgoa-2",
        "title": "GitOps principles",
        "weight": "30%",
        "skills": "Declarative, versioned, pulled and continuously reconciled operation."
      },
      {
        "id": "cgoa-3",
        "title": "Adjacent practices",
        "weight": "16%",
        "skills": "Configuration, infrastructure code and CI/CD relationships."
      },
      {
        "id": "cgoa-4",
        "title": "Delivery patterns",
        "weight": "20%",
        "skills": "Environment and reconciliation design."
      },
      {
        "id": "cgoa-5",
        "title": "Tool landscape",
        "weight": "14%",
        "skills": "GitOps implementation choices and integrations."
      }
    ],
    "updateNotice": "",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "ica",
    "name": "Istio Certified Associate",
    "issuer": "CNCF / Linux Foundation",
    "examCode": "ICA",
    "priority": "optional",
    "level": "Associate",
    "officialUrl": "https://training.linuxfoundation.org/certification/istio-certified-associate-ica/",
    "syllabusUrl": "https://training.linuxfoundation.org/certification/istio-certified-associate-ica/",
    "overview": "A service-mesh specialization for teams using Istio. Learn Kubernetes first.",
    "required": "No formal prerequisites listed.",
    "recommended": "Kubernetes networking, TLS identity and troubleshooting service communication.",
    "format": "Proctored, practical and multiple-choice exam",
    "domains": [
      {
        "id": "ica-1",
        "title": "Mesh installation and upgrades",
        "weight": "20%",
        "skills": "Helm/istioctl, sidecar/ambient choices and upgrade strategies."
      },
      {
        "id": "ica-2",
        "title": "Traffic controls",
        "weight": "35%",
        "skills": "Routing, ingress/egress, policies, resilience and fault injection."
      },
      {
        "id": "ica-3",
        "title": "Workload protection",
        "weight": "25%",
        "skills": "Authorization, mutual TLS, JWT and edge encryption."
      },
      {
        "id": "ica-4",
        "title": "Mesh diagnosis",
        "weight": "20%",
        "skills": "Configuration, control-plane and data-plane troubleshooting."
      }
    ],
    "updateNotice": "Use the revised ICA blueprint released in August 2025 rather than older domain weights.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "google-devops",
    "name": "Professional Cloud DevOps Engineer",
    "issuer": "Google Cloud",
    "examCode": "Professional Cloud DevOps Engineer",
    "priority": "advanced",
    "level": "Professional",
    "officialUrl": "https://cloud.google.com/learn/certification/cloud-devops-engineer",
    "syllabusUrl": "https://services.google.com/fh/files/misc/professional_cloud_devops_engineer_exam_guide_english.pdf",
    "overview": "A Google Cloud-specific DevOps and SRE credential, relevant when operating on that platform.",
    "required": "No formal prerequisites listed.",
    "recommended": "Google recommends 3+ years in industry including 1+ year designing/managing Google Cloud production systems.",
    "format": "Multiple-choice exam",
    "domains": [
      {
        "id": "google-devops-1",
        "title": "Organization and infrastructure",
        "weight": "~20%",
        "skills": "Resource hierarchy, governance, infrastructure automation and environments."
      },
      {
        "id": "google-devops-2",
        "title": "Delivery pipelines",
        "weight": "~25%",
        "skills": "Continuous testing, artifacts, deployment patterns and pipeline protection."
      },
      {
        "id": "google-devops-3",
        "title": "SRE practice",
        "weight": "~18%",
        "skills": "Service objectives, error budgets, lifecycle and incident mitigation."
      },
      {
        "id": "google-devops-4",
        "title": "Operational visibility",
        "weight": "~25%",
        "skills": "Instrumentation, logs, traces, alerts and diagnosis."
      },
      {
        "id": "google-devops-5",
        "title": "Efficiency",
        "weight": "~12%",
        "skills": "Performance, capacity utilization and cost tradeoffs."
      }
    ],
    "updateNotice": "English exam changes on 23 November 2026. The displayed summary is the pre-change guide; the new guide changes weights to 18 / 30 / 18 / 22 / 12 and adds agent-related operations.",
    "extraLinks": [
      {
        "label": "Guide for exams from 23 November 2026",
        "url": "https://services.google.com/fh/files/misc/112326_professional_cloud_devops_engineer_exam_guide_english.pdf"
      }
    ],
    "checkedAt": "2026-11-15"
  },
  {
    "id": "azure-devops",
    "name": "Microsoft Certified: DevOps Engineer Expert",
    "issuer": "Microsoft",
    "examCode": "AZ-400",
    "priority": "advanced",
    "level": "Expert",
    "officialUrl": "https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/",
    "syllabusUrl": "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-400",
    "overview": "The Azure/GitHub delivery alternative for engineers working in the Microsoft ecosystem.",
    "required": "Earn Azure Administrator Associate or Azure Developer Associate in addition to passing AZ-400; verify the current credential pathway.",
    "recommended": "Azure administration/development experience plus GitHub and Azure DevOps delivery skills.",
    "format": "Microsoft proctored exam",
    "domains": [
      {
        "id": "azure-devops-1",
        "title": "Processes and communication",
        "weight": "10–15%",
        "skills": "Traceability, feedback, team workflow and operational measures."
      },
      {
        "id": "azure-devops-2",
        "title": "Source-control strategy",
        "weight": "10–15%",
        "skills": "Branching, reviews and repository policies."
      },
      {
        "id": "azure-devops-3",
        "title": "Build and release engineering",
        "weight": "50–55%",
        "skills": "CI/CD design, deployment, testing and package delivery."
      },
      {
        "id": "azure-devops-4",
        "title": "Security and compliance",
        "weight": "10–15%",
        "skills": "Secure workflows and policy controls."
      },
      {
        "id": "azure-devops-5",
        "title": "Instrumentation",
        "weight": "5–10%",
        "skills": "Observability, alerts and operational feedback."
      }
    ],
    "updateNotice": "The linked skills outline is dated 27 July 2026. Passing AZ-400 alone does not award the Expert credential.",
    "extraLinks": [],
    "checkedAt": "2026-11-15"
  }
];

# 🚀 Orivian Campus V2 — Interactive DevOps Engineering Platform

A multi-course interactive DevOps and Cloud engineering training platform with hands-on practice, architecture diagrams, step-by-step challenges, terminal tasks, and devops theory.

---

## 📚 Included Courses

1. **Dashboard & Hub**: Overview, certifications, metrics, and progress tracking.
2. **Linux Fundamentals**: File systems, process management, systemd services, permissions, and bash.
3. **Computer Networking**: OSI model, TCP/IP, DNS, HTTP/HTTPS, subnets, proxies, and load balancers.
4. **System Design**: High availability, caching, latency vs throughput, vertical vs horizontal scaling.
5. **Docker**: Container lifecycles, Dockerfiles, multi-stage builds, networking, and volumes.
6. **Docker Compose**: Multi-container orchestration, env variables, dependency order, health checks.
7. **Kubernetes**: Pods, Deployments, Services, Ingress, ConfigMaps, Secrets, PVCs.
8. **Helm**: Package manager for Kubernetes, templates, values, chart structure, releases.
9. **AWS**: IAM, EC2, VPC, S3, RDS, Lambda, CloudWatch, ALB.
10. **Terraform**: Infrastructure as Code, HCL, providers, state management, modules, drift.
11. **Ansible**: Agentless configuration management, playbooks, inventory, roles, templates.
12. **CI/CD**: Pipelines, GitHub Actions, Jenkins, testing stages, automated deployment.
13. **Git & GitHub**: Branching strategies, rebase, merge conflict resolution, pull request workflows.
14. **GitOps**: Declarative deployments, ArgoCD, reconciliation loops, pull-based delivery.
15. **Cloud Fundamentals**: Public, private, hybrid cloud, cloud native patterns, multi-region.
16. **Monitoring**: Metrics collection, Prometheus, Grafana, alerting rules, dashboards.
17. **Logging & Tracing**: Distributed tracing, OpenTelemetry, centralized logging (ELK / Loki).
18. **SRE Fundamentals**: SLOs, SLIs, SLAs, error budgets, incident management, blameless postmortems.
19. **SRE Concepts**: Reliability engineering, chaos engineering, toil reduction, resilience.
20. **Security & Secrets**: Secrets management (Vault), least privilege, OWASP, vulnerability scanning.
21. **Service Mesh**: Istio, Envoy, mTLS, traffic splitting, circuit breakers.
22. **Python for DevOps**: Scripting, automation, REST API consumption, SDKs (boto3).
23. **Shell Scripting**: Bash scripting, error handling, automation scripts, cron jobs.
24. **Performance Testing**: Load testing, stress testing (k6, Locust), benchmarking, bottlenecks.
25. **AI for DevOps**: AI-assisted operations, LLM integrations, automated remediation.

---

## 🛠️ Local Development

```bash
# 1. Install dependencies
npm install

# 2. Build all courses into /site
npm run build

# 3. Start local development server
npm run dev
```

Visit [http://localhost:4170](http://localhost:4170) to explore the courses.

---

## 🚀 Deployment (Vercel)

The repository includes a ready-to-deploy `vercel.json` configuration:

- **Build Command**: `node build.mjs`
- **Output Directory**: `site`
- **Clean URLs**: Enabled

When connected to Vercel via GitHub or deployed via Vercel CLI, Vercel automatically builds all 25 courses and serves them with static CDN caching.

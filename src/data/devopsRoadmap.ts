import type { Course } from '../types';
import { courseProgress } from '../lib/courseProgress';

export const roadmapPhases = [
  { id: 'foundation', title: 'Build your foundation', description: 'Learn the system, the network and the tools you will automate.', tone: 'primary' },
  { id: 'delivery', title: 'Build and deliver', description: 'Make software delivery repeatable with pipelines and containers.', tone: 'amber' },
  { id: 'infrastructure', title: 'Orchestrate and provision', description: 'Run workloads and manage cloud infrastructure as code.', tone: 'emerald' },
  { id: 'operations', title: 'Observe, secure and test', description: 'Understand system health, protect access and test capacity.', tone: 'rose' },
  { id: 'reliability', title: 'Operate with reliability', description: 'Connect deployment control, service communication and SRE practices.', tone: 'orange' },
] as const;

export const devopsRoadmap = [
  { courseId:'c1', phase:'foundation', focus:'Linux', outcome:'Manage users, files, permissions, processes and services on your own lab server.' },
  { courseId:'c2', phase:'foundation', focus:'Networking', outcome:'Trace a request through DNS, routing, ports and firewalls; explain where it fails.' },
  { courseId:'c3', phase:'foundation', focus:'Git & GitHub', outcome:'Use branches, pull requests and conflict resolution to deliver a reviewed change.' },
  { courseId:'c4', phase:'foundation', focus:'Shell Scripting', outcome:'Automate a repeatable task with arguments, exit codes and error handling.' },
  { courseId:'c5', phase:'foundation', focus:'Python', outcome:'Write a small automation tool that reads configuration, calls an API and reports errors.' },
  { courseId:'c6', phase:'delivery', focus:'CI/CD', outcome:'Build a pipeline that tests a change and produces a versioned deployment artifact.' },
  { courseId:'c7', phase:'delivery', focus:'Docker', outcome:'Build an application image and run it with explicit configuration and persistent data.' },
  { courseId:'c8', phase:'delivery', focus:'Docker Compose', outcome:'Run a local multi-service application with networks, volumes and health checks.' },
  { courseId:'c9', phase:'infrastructure', focus:'Kubernetes', outcome:'Deploy an application and investigate its pods, services, configuration and rollout.' },
  { courseId:'c10', phase:'infrastructure', focus:'Helm', outcome:'Package a deployment with reusable templates and environment-specific values.' },
  { courseId:'c11', phase:'infrastructure', focus:'Cloud (AWS)', outcome:'Explain the identity, network, compute and storage boundaries of a lab application.' },
  { courseId:'c12', phase:'infrastructure', focus:'Terraform', outcome:'Review a plan, manage state and provision a small infrastructure change.' },
  { courseId:'c13', phase:'infrastructure', focus:'Ansible', outcome:'Configure a lab host with an idempotent playbook and verify the result.' },
  { courseId:'c14', phase:'operations', focus:'Monitoring (Prometheus, Grafana)', outcome:'Collect useful metrics, build a dashboard and explain an actionable alert.' },
  { courseId:'c15', phase:'operations', focus:'Logging & Tracing', outcome:'Follow one failed request across logs and traces to locate the failing component.' },
  { courseId:'c16', phase:'operations', focus:'Security & Secrets', outcome:'Apply least privilege and describe how application secrets are stored and rotated.' },
  { courseId:'c17', phase:'operations', focus:'Performance Testing', outcome:'Measure latency and error rates under a controlled load and explain the bottleneck.' },
  { courseId:'c18', phase:'reliability', focus:'GitOps (ArgoCD)', outcome:'Use a reviewed Git change to reconcile a deployment and investigate drift.' },
  { courseId:'c19', phase:'reliability', focus:'Service Mesh', outcome:'Explain and inspect service traffic policy, identity and telemetry in a lab.' },
  { courseId:'c20', phase:'reliability', focus:'SRE Concepts', outcome:'Define a service indicator and objective, then write a useful incident review.' },
];

export function buildRoadmap(courses: Course[], completed: Set<string>) {
  return devopsRoadmap.flatMap((step,index) => {
    const course = courses.find(course => course.id === step.courseId);
    if (!course) return [];
    const progress = courseProgress(course,completed);
    return [{...step,number:index+1,course,progress}];
  });
}

import type { Lesson } from '../types';
import { module1ProvidedReference } from './module1ProvidedReference';
import { module2ProvidedReference } from './module2ProvidedReference';
import { module3ProvidedReference } from './module3ProvidedReference';
import { module4ProvidedReference } from './module4ProvidedReference';
import { module5ProvidedReference } from './module5ProvidedReference';
import { module6ProvidedReference } from './module6ProvidedReference';
import { module7ProvidedReference } from './module7ProvidedReference';
import { module8ProvidedReference } from './module8ProvidedReference';
import { module9ProvidedReference } from './module9ProvidedReference';
import { module9ObservabilityBridge } from './module9ObservabilityBridge';

export const module1Guide: Lesson = {
  id: 'l_1_guide', moduleId: 'm1', order: 1, type: 'guide',
  title: 'User & Group Management · Parts & Subparts',
  description: '16 manageable parts: start with users and groups, build safer access, practise in your lab, then explore automation and revision. Each part has clearly titled subparts. Open one subpart at a time; all explanations, examples and commands are included.',
  content: module1ProvidedReference,
};
export const module2Guide: Lesson = {
  id: 'l_2_guide', moduleId: 'm2', order: 1, type: 'guide',
  title: 'File & Directory Management · Parts & Subparts',
  description: '17 manageable parts with clearly named subparts: file operations, links, attributes, filesystem layout, deployment examples, troubleshooting and labs. All supplied content is included.',
  content: module2ProvidedReference,
};

export const module3Guide: Lesson = {
  id: 'l_3_guide', moduleId: 'm3', order: 1, type: 'guide',
  title: 'File Permission Management · Parts & Subparts',
  description: '15 manageable parts with clearly named subparts: chmod, chown, chgrp, umask, ACLs, special permissions, production examples, troubleshooting and practical labs. All supplied content is included.',
  content: module3ProvidedReference,
};

export const module4Guide: Lesson = {
  id: 'l_4_guide', moduleId: 'm4', order: 1, type: 'guide',
  title: 'Process Management · Parts & Subparts',
  description: '20 parts with clearly named subparts: process inspection, states, signals, job control, priorities, systemd services, resource controls, troubleshooting and labs. All supplied content is included.',
  content: module4ProvidedReference,
};

export const module5Guide: Lesson = {
  id: 'l_5_guide', moduleId: 'm5', order: 1, type: 'guide',
  title: 'Package Management · Parts & Subparts',
  description: '20 parts with clearly named subparts: APT, dpkg, DNF, YUM, RPM, pip, npm, RubyGems, repositories, package trust, versioning, patching, automation and labs. All supplied content is included.',
  content: module5ProvidedReference,
};

export const module6Guide: Lesson = {
  id: 'l_6_guide', moduleId: 'm6', order: 1, type: 'guide',
  title: 'Disk & Storage Management · Parts & Subparts',
  description: '20 parts with clearly named subparts: disk discovery, partitions, ext4/XFS, mounts, fstab, LVM, snapshots, RAID, AWS EBS, monitoring, troubleshooting and labs. All supplied content is included.',
  content: module6ProvidedReference,
};

export const module7Guide: Lesson = {
  id: 'l_7_guide', moduleId: 'm7', order: 1, type: 'guide',
  title: 'Network Management · Parts & Subparts',
  description: '21 parts with clearly named subparts: interfaces, IP and CIDR, Netplan, NetworkManager, DNS, routing, firewalls, connectivity, tcpdump, AWS networking, troubleshooting and labs. All supplied content is included.',
  content: module7ProvidedReference,
};

export const module8Guide: Lesson = {
  id: 'l_8_guide', moduleId: 'm8', order: 1, type: 'guide',
  title: 'Service Management · Parts & Subparts',
  description: '19 parts with clearly named subparts: systemd, systemctl, unit files, boot targets, journalctl, a Python service project, recovery, hardening, troubleshooting and practical labs. All supplied content is included.',
  content: module8ProvidedReference,
};

export const module9Guide: Lesson = {
  id: 'l_9_guide', moduleId: 'm9', order: 1, type: 'guide',
  title: 'Log Management · Parts & Subparts',
  description: '18 parts covering Linux logs, persistent journaling, journalctl queries, rsyslog, logrotate, kernel messages, structured logging, observability platforms, troubleshooting, labs and an EC2 capstone.',
  content: module9ProvidedReference.replace('## 14. Production troubleshooting scenarios', `${module9ObservabilityBridge}\n\n## 14. Production troubleshooting scenarios`),
};

// Previously shared topic URLs now open the corresponding complete guide.
export function resolveModuleGuideLink(lessonId: string | null) {
  if (lessonId && /^l_1_(?:\d+|quiz)$/.test(lessonId)) return module1Guide.id;
  if (lessonId && /^l_2_\d+$/.test(lessonId)) return module2Guide.id;
  if (lessonId && /^l_3_\d+$/.test(lessonId)) return module3Guide.id;
  if (lessonId && /^l_4_\d+$/.test(lessonId)) return module4Guide.id;
  if (lessonId && /^l_5_\d+$/.test(lessonId)) return module5Guide.id;
  if (lessonId && /^l_6_\d+$/.test(lessonId)) return module6Guide.id;
  if (lessonId && /^l_7_\d+$/.test(lessonId)) return module7Guide.id;
  if (lessonId && /^l_8_\d+$/.test(lessonId)) return module8Guide.id;
  if (lessonId && /^l_9_\d+$/.test(lessonId)) return module9Guide.id;
  return lessonId;
}

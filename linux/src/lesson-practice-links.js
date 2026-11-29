import { guidedLabByTopic } from './practice/guided-labs.js';
const practiceFiles = import.meta.glob(['./practice-data/*.json', '!./practice-data/index.json'], { import: 'default' });
const auditedSections = new Set([
  'scripting', 'scheduling', 'logs', 'monitoring', 'security', 'firewall', 'boot', 'kernel',
  'swap', 'backup', 'text', 'env', 'troubleshooting', 'webserver', 'namespaces', 'cgroups', 'containers', 'automation',
]);

export const isLateCourseSection = section => auditedSections.has(section);

export async function hasStepPractice(section, step) {
  if (step === 1 && guidedLabByTopic.has(section)) return true;
  const entries = await practiceFiles['./practice-data/' + section + '.json']?.();
  return entries?.some(
    entry => entry.learnLink === '#/' + section + '/' + step,
  ) ?? false;
}

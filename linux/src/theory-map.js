import { sshTheoryRoute } from './practice/ssh-theory-routes.js';

export const theorySections = [
  ['users', 'groups'], ['files'], ['permissions'], ['processes'], ['packages'], ['disks', 'filesystems', 'lvm', 'swap'],
  ['networking'], ['services'], ['logs'], ['backup'], ['security', 'ssh', 'firewall'], ['env'], ['scheduling'],
  ['monitoring'], ['boot', 'kernel'], ['scripting'],
];

export function theoryModuleFor(section) {
  const index = theorySections.findIndex((sections) => sections.includes(section));
  return index < 0 ? null : 'm' + String(index + 1).padStart(2, '0');
}

const scriptingChapters = [2, 3, 4, 5, 6, 9, 22];

export function theoryRouteFor(section, step, index) {
  if (section === 'basics' || section === 'commands') return '#/practice/theory/' + section;
  if (section === 'scripting' && scriptingChapters[index]) {
    return '#/practice/theory/scripting/masterclass/chapter-' + scriptingChapters[index];
  }
  const schedulingChapter = [1, 2, 3, 4, 6, 17][index];
  if (section === 'scheduling' && schedulingChapter) {
    return '#/practice/theory/scheduling/masterclass/chapter-' + schedulingChapter;
  }
  const logsChapter = [1, 2, 4, 6, 7, 17][index];
  if (section === 'logs' && logsChapter) return '#/practice/theory/logs/masterclass/chapter-' + logsChapter;
  const monitoringChapter = [1, 2, 3, 3, 5, 6, 14][index];
  if (section === 'monitoring' && monitoringChapter) return '#/practice/theory/monitoring/masterclass/chapter-' + monitoringChapter;
  const securityChapter = [1, 2, 7, 7, 10, 21][index];
  if (section === 'security' && securityChapter) return '#/practice/theory/security/masterclass/chapter-' + securityChapter;
  const firewallChapter = [1, 5, 4, 6, 14, 17][index];
  if (section === 'firewall' && firewallChapter) return '#/practice/theory/firewall/masterclass/chapter-' + firewallChapter;
  const bootChapter = [1, 2, 3, 5, 7, 14, 18][index];
  if (section === 'boot' && bootChapter) return '#/practice/theory/boot/masterclass/chapter-' + bootChapter;
  const kernelChapter = [1, 3, 5, 5, 6, 19][index];
  if (section === 'kernel' && kernelChapter) return '#/practice/theory/kernel/masterclass/chapter-' + kernelChapter;
  const swapChapter = [7, 10, 9, 12, 14, 21][index];
  if (section === 'swap' && swapChapter) return '#/practice/theory/swap/masterclass/chapter-' + swapChapter;
  const backupChapter = [1, 4, 4, 5, 12, 19][index];
  if (section === 'backup' && backupChapter) return '#/practice/theory/backup/masterclass/chapter-' + backupChapter;
  const textChapter = [1, 3, 4, 8, 9, 7, 6, 12][index];
  if (section === 'text' && textChapter) return '#/practice/theory/text/masterclass/chapter-' + textChapter;
  const envChapter = [1, 3, 6, 2, 5, 5, 19][index];
  if (section === 'env' && envChapter) return '#/practice/theory/env/masterclass/chapter-' + envChapter;
  const troubleshootingChapter = [2, 4, 5, 6, 9, 8, 23][index];
  if (section === 'troubleshooting' && troubleshootingChapter) {
    return '#/practice/theory/troubleshooting/masterclass/chapter-' + troubleshootingChapter;
  }
  const webserverChapter = [1, 4, 11, 8, 9, 20][index];
  if (section === 'webserver' && webserverChapter) return '#/practice/theory/webserver/masterclass/chapter-' + webserverChapter;
  const namespacesChapter = [1, 5, 7, 8, 9, 6, 10, 5, 22][index];
  if (section === 'namespaces' && namespacesChapter) {
    return '#/practice/theory/namespaces/masterclass/chapter-' + namespacesChapter;
  }
  const cgroupsChapter = [1, 3, 4, 5, 6, 7, 8, 11, 16, 20][index];
  if (section === 'cgroups' && cgroupsChapter) return '#/practice/theory/cgroups/masterclass/chapter-' + cgroupsChapter;
  const containersPage = ['chapter-1', 'chapter-8', 'chapter-9', 'chapter-11', 'chapter-16', 'chapter-4', 'command-reference'][index];
  if (section === 'containers' && containersPage) return '#/practice/theory/containers/masterclass/' + containersPage;
  const automationChapter = [1, 3, 12, 12, 12, 23][index];
  if (section === 'automation' && automationChapter) return '#/practice/theory/automation/masterclass/chapter-' + automationChapter;
  const sshRoute = section === 'ssh' ? sshTheoryRoute(index) : null;
  const route = sshRoute ?? step?.theory ?? theoryModuleFor(section);
  return route ? '#/practice/theory/' + route : null;
}

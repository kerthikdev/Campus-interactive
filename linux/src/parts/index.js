// Lessons whose topics are split into parts. Each part has its own explanation and animation.
// Everything else in the course keeps the classic step view.
import basics from './basics.js';
import { SCENES as basicsScenes } from './basics-scenes.js';
import commands from './commands.js';
import { SCENES as commandsScenes } from './commands-scenes.js';
import files from './files.js';
import { SCENES as filesScenes } from './files-scenes.js';
import users from './users.js';
import { SCENES as usersScenes } from './users-scenes.js';
import groups from './groups.js';
import { SCENES as groupsScenes } from './groups-scenes.js';
import permissions from './permissions.js';
import { SCENES as permissionScenes } from './permissions-scenes.js';

import processes from './processes.js';
import { SCENES as processScenes } from './processes-scenes.js';

import services from './services.js';
import packages from './packages.js';
import { operationScenes } from './operations-scenes.js';
import { EXTENDED_PARTS } from './extended-topics.js';

export const PART_LESSONS = { basics, commands, files, users, groups, permissions, processes, services, packages, ...EXTENDED_PARTS };
export const PART_SCENES = { basics: basicsScenes, commands: commandsScenes, files: filesScenes, users: usersScenes, groups: groupsScenes, permissions: permissionScenes, processes: processScenes, services: operationScenes(services,'services'), packages: operationScenes(packages,'packages'), ...Object.fromEntries(Object.entries(EXTENDED_PARTS).map(([id,topic])=>[id,operationScenes(topic,id)])) };

/** Put the parts on the steps of an expanded lesson. Step count and order never change. */
export function withParts(id, lesson) {
  const extra = PART_LESSONS[id];
  if (!extra) return lesson;
  return {
    ...lesson, subtitle: extra.subtitle, minutes: extra.minutes, learn: extra.learn,
    steps: lesson.steps.map((step, i) => {
      const { parts, title, questions, goal } = extra.steps[i];
      return { ...step, goal, title: title ?? step.title, parts, questions, body: parts.flatMap((part) => part.body) };
    }),
  };
}

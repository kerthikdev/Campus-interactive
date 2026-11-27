// CI/CD foundations in syllabus order.
import buildSystems from './build-systems.js';
import concepts from './concepts.js';
import pipelines from './pipeline-anatomy.js';
import softwareDelivery from './software-delivery.js';
import gitForCicd from './git-for-cicd.js';

export default {
  'software-delivery': softwareDelivery,
  'git-for-cicd': gitForCicd,
  concepts,
  pipelines,
  'build-systems': buildSystems,
};

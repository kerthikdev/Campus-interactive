import theory from './theory.json';
import labs from './labs.json';
import legacyLabs from './legacy-labs.json';
import projects from './projects.json';
import quiz from './quiz.json';
import { projects as existingProjects } from '../practice-data/index.json';

export const data = { theory, labs, projects, quiz };
export const legacy = {
  labs: legacyLabs.map((lab) => ({ ...lab, legacy: true })),
  projects: existingProjects.map((project) => ({
    ...project,
    deliverables: project.deliverable ? [project.deliverable] : [],
    stretch: project.next ? [project.next] : [],
  })),
  async renderTheory(box, parts) {
    const { renderTheoryPane } = await import('../theory.js');
    if (box.isConnected && !box.closest('[hidden]')) return renderTheoryPane(box, parts);
  },
  async renderLab(box, topic, id, query) {
    const { renderLinuxLab } = await import('../labs.js');
    if (box.isConnected && !box.closest('[hidden]')) return renderLinuxLab(box, topic, id, query);
  },
  async renderQuiz(box) {
    const { renderPractice } = await import('../practice.js');
    if (box.isConnected && !box.closest('[hidden]')) renderPractice(box);
  },
};

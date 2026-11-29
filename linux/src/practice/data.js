import { guidedLabByTopic, guidedLabCatalog } from './guided-labs.js';
import { guidedProjects, guidedProjectByTopic } from './guided-projects.js';
import originalTheory from './theory.json';
import summaries from './theory-summaries.json';
import { SECTIONS } from '../sections.js';
import labs from './labs.json';
import legacyLabs from './legacy-labs.json';
import projects from './projects.json';
import quiz from './quiz.json';
import { reviewQuizBanks } from './quiz-review.js';
import { isolationQuiz } from './isolation-quiz.js';
import { projects as existingProjects } from '../practice-data/index.json';

const theoryBySection = new Map(originalTheory.map(module => [module.id, module]));
const theory = SECTIONS.map(([id, title]) => {
  const module = theoryBySection.get(id) ?? {
    id, title, topics: [{ id: 'overview', title: 'Overview', step: 1, minutes: 2,
      body: [], keyNotes: [], takeaways: [] }],
  };
  const project = guidedProjectByTopic.get(id);
  return {
    ...module,
    guidedLab: guidedLabByTopic.get(id)?.id,
    guidedProject: project && { id: project.id, title: project.title },
    topics: module.topics.map((topic, index) => index === 0
      ? { ...topic, summary: summaries[id] }
      : topic),
  };
});

export const data = { theory, labs, projects: [...guidedProjects, ...projects], quiz: [...reviewQuizBanks(quiz), ...isolationQuiz] };
export const legacy = {
  loadTheoryGuides: () => import('./course-guides.js').then(module => module.guides),
  labs: [...guidedLabCatalog, ...legacyLabs.map((lab) => ({ ...lab, legacy: true }))],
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

import { modules } from './theory-data/index.json';
import { store } from './store.js';
import { createTheoryReader } from './theory-reader.js';

const loaders = import.meta.glob('./theory-data/m*.json', { import: 'default' });
const noteLoaders = import.meta.glob('./theory-data/keynotes/m*.json', { import: 'default' });
const modulesWithNotes = modules.map(module => {
  if (!module.supplementary) return module;
  const notes = module.supplementary.flatMap(part => part.topics);
  return { ...module, parts: [...module.parts, ...module.supplementary], topics: module.topics + notes.length,
    minutes: module.minutes + notes.reduce((sum, topic) => sum + topic.minutes, 0) };
});

export const renderTheoryPane = createTheoryReader({
  modules: modulesWithNotes, store, root: '#/practice/theory', title: 'Linux Theory', workspace: true,
  description: 'Read the 16 modules from the Linux course.',
  libraryHref: '../devops-theory/',
  loadModule: async (id) => {
    const [module, { default: supplements }, notes] = await Promise.all([
      loaders[`./theory-data/${id}.json`](), import('./theory-data/supplements.json'),
      noteLoaders[`./theory-data/keynotes/${id}.json`]?.().catch(() => null),
    ]);
    return { ...module, pages: { ...module.pages, ...supplements[id] }, notes };
  },
  loadSearch: () => import('./theory-data/search.json').then((file) => file.default),
});

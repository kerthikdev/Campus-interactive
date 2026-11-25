import { modules } from './theory-data/index.json';
import { store } from './store.js';
import { createTheoryReader } from './theory-reader.js';

const loaders = import.meta.glob('./theory-data/m*.json', { import: 'default' });

export const renderTheoryPane = createTheoryReader({
  modules, store, root: '#/practice/theory', title: 'Linux Theory',
  description: 'Read the 16 modules from the Linux course.',
  libraryHref: '../devops-theory/',
  loadModule: (id) => loaders[`./theory-data/${id}.json`](),
  loadSearch: () => import('./theory-data/search.json').then((file) => file.default),
});

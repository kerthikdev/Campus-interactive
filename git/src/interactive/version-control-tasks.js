import { DEMO_REMOTE, demoHistory, gitState } from '../sim/git-sim.js';

const identity = { name: 'Ada Lovelace', email: 'ada@example.com' };
const seeded = () => gitState({ ...demoHistory(), identity, repoExists: true });
const changes = (state, ...files) => state.commits.at(-1)?.changed.join() === files.join();
const check = (question, options, answer) => ({ question, options, answer });

export const tasks = [
  {
    start: () => gitState(), hint: 'Let Sam save once without Git and once with Git.',
    goal: state => state.tried.length === 2,
    success: 'You saw how tracking keeps both changes.',
    check: check('With Git, what happens to your recorded edit?', ['It stays in an earlier photo.', 'Sam’s save erases it.'], 0),
  },
  {
    start: seeded, hint: 'Edit, add, and save app.js twice. Open the first photo and return to the latest.',
    goal: state => state.commits.length >= 3 && state.commits.slice(1, 3).every(commit => commit.changed.includes('app.js'))
      && state.visitedPhotos.includes(state.commits[0].hash) && state.viewed === null,
    success: 'You made two save points and looked back at the first.',
    check: check('README.md stayed the same. What does Git do with that file?', ['It duplicates the contents.', 'It reuses the saved contents.'], 1),
  },
  {
    start: () => {
      const state = seeded();
      return { ...state, files: { ...state.files, 'app.js': { tracked: true, content: 'Local edit\n' }, 'notes.txt': { tracked: false, content: 'A note\n' } } };
    },
    hint: 'Save only notes.txt. Click it to add it, or drag it into the box.',
    goal: state => state.commits.length > 1 && changes(state, 'notes.txt')
      && state.commits.at(-1).snapshot['app.js'] !== state.files['app.js'].content,
    success: 'Nice, that’s a commit. The app.js edit is still on your desk.',
    check: check('Does the unstaged app.js edit go into this photo?', ['Yes, all edits go in.', 'No, only the box contents go in.'], 1),
  },
  {
    start: () => gitState({ repoExists: true,
      files: { 'README.md': { content: 'Notes app\n', tracked: false } },
      staged: new Set(['README.md']), index: { 'README.md': 'Notes app\n' } }),
    hint: 'Try committing first. Save a name and email in both settings scopes, then try again.',
    goal: state => state.scopes.length === 2 && !!state.identity && state.commits.at(-1)?.author === state.identity.name
      && ['global','local'].every(scope => state.config[scope]['user.name'] && state.config[scope]['user.email']),
    success: 'Your commit shows the identity Git used.',
  },
  {
    start: () => gitState(), hint: 'Initialize notes-app and clone the demo remote into site.',
    goal: state => !!state.repositories['notes-app'] && state.repositories.site?.remotes.origin === DEMO_REMOTE,
    success: 'You made an empty project and a separate copy with 24 save points.',
    check: check('Where does the clone put its files?', ['In a separate site folder.', 'Inside notes-app’s .git folder.'], 0),
  },
  {
    start: () => {
      const state = seeded();
      return { ...state, files: { 'app.js': { content: 'App update\n', tracked: true }, 'README.md': { content: 'Notes update\n', tracked: true } } };
    },
    hint: 'Make two separate commits, one with app.js and one with README.md.',
    goal: state => state.commits.length === 3
      && state.commits[1].changed.join() === 'app.js' && changes(state, 'README.md'),
    success: 'You saved the app and README in separate commits.',
  },
];

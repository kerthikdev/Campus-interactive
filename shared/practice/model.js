export const sections = [
  ['theory', 'Theory'], ['lab', 'Lab'], ['projects', 'Projects'], ['quiz', 'Quiz'],
];

const sectionIds = new Set(sections.map(([id]) => id));
export const practiceHome = (store) => {
  const last = store.get('practice-section', 'theory');
  return sectionIds.has(last) ? '#/practice/' + last : '#/practice/theory';
};

export function practiceRoute(hash, { legacyTopics } = {}) {
  const [path, search] = hash.split('?');
  const [root, key, ...parts] = path.replace(/^#\//, '').split('/');
  if (root !== 'practice') return null;
  const query = new URLSearchParams(search);
  const validParts = parts.every((part) => /^[\w-]+$/.test(part));
  if (validParts && sectionIds.has(key)) return { section: key, parts, query };
  if (validParts && legacyTopics?.has(key)) {
    query.set('topic', key);
    return { section: 'lab', parts, query };
  }
  return { section: 'theory', parts: [], query };
}

export const labAddress = (id, { topic, step, goal } = {}) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ topic, step, goal })) {
    if (value != null) query.set(key, value);
  }
  return '#/practice/lab' + (id ? '/' + encodeURIComponent(id) : '') + (query.size ? '?' + query : '');
};

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

export function storageFor(prefix) {
  return {
    get(key, fallback) {
      try {
        const raw = (globalThis.campusStorage ?? localStorage).getItem(prefix + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch { return fallback; }
    },
    set(key, value) {
      try { (globalThis.campusStorage ?? localStorage).setItem(prefix + key, JSON.stringify(value)); } catch {}
    },
  };
}

const object = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export function projectStatus(project, saved, labs) {
  if (saved[project.id] === 'done') return 'done';
  const stages = project.stages ?? [];
  if (stages.length && stages.every(({ id, goal }) => goal == null ? labs[id]?.completed : labs[id]?.goals?.[goal])) return 'done';
  return saved[project.id] === 'in-progress' || stages.some(({ id }) => labs[id]?.started) ? 'in-progress' : 'not-started';
}

export function practiceProgress(store) {
  const records = (key) => object(store.get(key, {}));
  const labs = () => records('lab-progress');
  const projects = () => records('project-progress');
  const quiz = () => records('quiz-best');
  const read = () => {
    const ids = store.get('theory-read', []);
    return Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === 'string'))] : [];
  };
  return {
    labs, projects, quiz, read,
    completeLab(id, topic) {
      const all = labs();
      store.set('lab-progress', { ...all, [id]: { ...all[id], section: topic, started: true, completed: true } });
    },
    setProject(id, status) {
      store.set('project-progress', { ...projects(), [id]: status });
    },
    saveQuiz(id, score) {
      if (!score.total) return;
      const all = quiz();
      const best = all[id];
      if (best && best.correct / best.total >= score.correct / score.total) return;
      store.set('quiz-best', { ...all, [id]: { correct: score.correct, total: score.total } });
    },
    markRead(id) {
      store.set('theory-read', [...new Set([...read(), id])]);
    },
    summary(catalog = []) {
      const labRecords = labs(), projectRecords = projects();
      const finishedProjects = new Set(Object.entries(projectRecords).filter(([, status]) => status === 'done').map(([id]) => id));
      for (const project of catalog) if (projectStatus(project, projectRecords, labRecords) === 'done') finishedProjects.add(project.id);
      return {
        labsDone: Object.values(labRecords).filter((record) => record?.completed).length,
        projectsDone: finishedProjects.size,
        quizzesPassed: Object.values(quiz()).filter((record) => record?.total && record.correct / record.total >= 0.7).length,
        theoryRead: read().length,
      };
    },
  };
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function selectQuestions(banks, max = 12) {
  // Sample one from each bank before taking another, so the whole-course quiz covers the syllabus.
  const pools = shuffle(banks).map(({ questions }) => shuffle(questions));
  const result = [];
  for (let depth = 0; depth < Math.max(...pools.map((pool) => pool.length), 0) && result.length < max; depth++) {
    for (const pool of pools) {
      if (pool[depth]) result.push(pool[depth]);
      if (result.length === max) break;
    }
  }
  return result;
}

export function gradeQuestion(question, selected) {
  const expected = Array.isArray(question.answer) ? question.answer : [question.answer];
  return expected.length === selected.length && expected.every((index) => selected.includes(index));
}

export function scoreQuiz(questions, results) {
  const total = questions.length;
  const correct = questions.filter(({ id }) => results.get(id) === true).length;
  const fraction = total ? correct / total : 0;
  return { correct, total, percent: Math.round(fraction * 100), passed: fraction >= 0.7 };
}

// A course becomes populated when its JSON files are added next to its Learn data.
export function coursePracticeData(files) {
  return Object.fromEntries(['theory', 'labs', 'projects', 'quiz'].map((name) =>
    [name, files['./practice/' + name + '.json'] ?? []]));
}

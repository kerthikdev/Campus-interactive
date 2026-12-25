import { migrateStep } from './lesson-order.js';

// Tiny localStorage wrapper — every access is guarded because storage can be
// unavailable (private windows, blocked site data).
const PREFIX = 'lx:';

export const store = {
  get(key, fallback) {
    try {
      const raw = (globalThis.campusStorage ?? localStorage).getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      (globalThis.campusStorage ?? localStorage).setItem(PREFIX + key, JSON.stringify(value));
      if (/^(theory-read|lab-progress|project-checks|project-progress|quiz-best|quiz-attempt:|journey-lab:|theory-module:)/.test(key)) {
        queueMicrotask(() => window.dispatchEvent(new Event('linux-practice-progress')));
      }
    } catch {}
  },
};

// progress: { [lessonId]: highest step index reached }
export const progress = {
  all() {
    const { filesWithOverview, groupsWithRecap, expandedTopics, ...reached } = store.get('progress', {});
    if (expandedTopics) return reached;
    if (filesWithOverview !== undefined) reached.files = filesWithOverview;
    else if (Number.isInteger(reached.files)) reached.files += 1;
    if (groupsWithRecap !== undefined) reached.groups = groupsWithRecap;
    else if (reached.groups === 5) reached.groups = 6;
    for (const [id, step] of Object.entries(reached)) {
      if (Number.isInteger(step)) reached[id] = migrateStep(id, step);
    }
    return reached;
  },
  reached(id) {
    return this.all()[id] ?? -1;
  },
  mark(id, step) {
    const p = this.all();
    if ((p[id] ?? -1) < step) {
      p[id] = step;
      store.set('progress', { ...p, expandedTopics: true });
    }
  },
  reset() {
    store.set('progress', {});
  },
};

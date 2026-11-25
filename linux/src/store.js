// Tiny localStorage wrapper — every access is guarded because storage can be
// unavailable (private windows, blocked site data).
const PREFIX = 'lx:';

export const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {}
  },
};

// progress: { [lessonId]: highest step index reached }
export const progress = {
  all() {
    const { filesWithOverview, groupsWithRecap, ...reached } = store.get('progress', {});
    if (filesWithOverview !== undefined) reached.files = filesWithOverview;
    else if (Number.isInteger(reached.files)) reached.files += 1;
    if (groupsWithRecap !== undefined) reached.groups = groupsWithRecap;
    else if (reached.groups === 5) reached.groups = 6;
    return reached;
  },
  reached(id) {
    return this.all()[id] ?? -1;
  },
  mark(id, step) {
    const p = this.all();
    if ((p[id] ?? -1) < step) {
      p[id] = step;
      // The legacy files lesson started at mkdir. Store the new index under a versioned key.
      if (Object.hasOwn(p, 'files')) {
        p.filesWithOverview = p.files;
        delete p.files;
      }
      // Old step 5 combined groupdel with the recap.
      if (Object.hasOwn(p, 'groups')) {
        p.groupsWithRecap = p.groups;
        delete p.groups;
      }
      store.set('progress', p);
    }
  },
  reset() {
    store.set('progress', {});
  },
};

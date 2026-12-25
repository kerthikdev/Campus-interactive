// Tiny localStorage wrapper — every access is guarded because storage can be
// unavailable (private windows, blocked site data).
const PREFIX = "git:";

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
    } catch {}
  },
};

// progress: { [lessonId]: highest step index reached }
export const progress = {
  all: () => store.get('progress', {}),
  reached(id) {
    return this.all()[id] ?? -1;
  },
  mark(id, step) {
    const p = this.all();
    if ((p[id] ?? -1) < step) {
      p[id] = step;
      store.set('progress', p);
    }
  },
  reset() {
    store.set('progress', {});
  },
};

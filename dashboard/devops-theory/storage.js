export const theoryReadKey = (id) => id === 'linux' ? 'lx:theory-read' : `devops-theory:${id}:theory-read`;

export function theoryProgress(value) {
  return Array.isArray(value) ? new Set(value.filter((entry) => typeof entry === 'string')).size : 0;
}

export function theoryStore(id) {
  const prefix = `devops-theory:${id}:`;
  return {
    get(key, fallback) {
      try {
        const value = (globalThis.campusStorage ?? localStorage).getItem(prefix + key);
        return value == null ? fallback : JSON.parse(value);
      } catch { return fallback; }
    },
    set(key, value) {
      try { (globalThis.campusStorage ?? localStorage).setItem(prefix + key, JSON.stringify(value)); } catch {}
    },
  };
}

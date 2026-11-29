export const studyKey = 'theory-study';
export function studyEntry(value) {
  return {
    ms: Number.isFinite(value?.ms) ? Math.max(0, value.ms) : 0,
    end: value?.end === true,
    studied: value?.studied === true,
  };
}

export function studyStatus(value, minutes, read) {
  const entry = studyEntry(value);
  const required = Math.max(20000, Math.min(300000, (Number(minutes) || 0) * 30000));
  if (read) return 'Read';
  if (entry.studied || (entry.end && entry.ms >= required)) return 'Studied';
  return entry.ms >= 10000 ? 'Quick look' : 'New';
}

export function activeStudyTime(from, to, activity, active) {
  return active ? Math.max(0, Math.min(to, activity + 60000) - from) : 0;
}

export function readStudy(store) {
  const value = store.get(studyKey, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function startStudy({ store, topic, marker, signal, refresh }) {
  let previous = Date.now();
  let activity = previous;
  let active = false;
  let release;
  let claiming = false;
  let pageHidden = false;
  const eligible = () => !signal.aborted && !pageHidden && !document.hidden && document.hasFocus();
  function claim() {
    if (!eligible() || release || claiming || !navigator.locks) return;
    claiming = true;
    navigator.locks.request('lx:theory-active-tab', { ifAvailable: true }, lock => {
      if (!lock || !eligible()) return;
      previous = Date.now();
      active = true;
      return new Promise(resolve => { release = resolve; });
    }).catch(() => {}).finally(() => { claiming = false; });
  }
  let elapsed = 0;
  let reached = false;
  let saving = Promise.resolve();
  let reset = store.get(studyKey + '-reset', 0);
  function sample() {
    const now = Date.now();
    const latestReset = store.get(studyKey + '-reset', 0);
    if (latestReset !== reset) {
      reset = latestReset;
      previous = Math.max(previous, Number(reset) || 0);
      elapsed = 0;
      reached = false;
    }
    elapsed += activeStudyTime(previous, now, activity, active);
    previous = now;
    active = Boolean(release) && eligible();
    if (!active && release) {
      release();
      release = undefined;
    }
    claim();
  }
  function save() {
    sample();
    if (!elapsed && !reached) return;
    const resetAtCapture = reset;
    const ms = elapsed;
    const end = reached;
    elapsed = 0;
    reached = false;
    saving = saving.then(() => {
      const write = () => {
        if (store.get(studyKey + '-reset', 0) !== resetAtCapture) return;
        const records = readStudy(store);
        const old = studyEntry(records[topic.route]);
        const next = { ms: old.ms + ms, end: old.end || end, studied: old.studied };
        next.studied = studyStatus(next, topic.minutes, false) === 'Studied';
        store.set(studyKey, { ...records, [topic.route]: next });
        refresh();
      };
      return navigator.locks ? navigator.locks.request('lx:theory-study', write) : write();
    });
  }
  const touched = () => { sample(); activity = Date.now(); };
  for (const event of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll']) {
    document.addEventListener(event, touched, { capture: true, passive: true, signal });
  }
  for (const event of ['focus', 'blur']) window.addEventListener(event, save, { signal });
  window.addEventListener('pagehide', () => {
    pageHidden = true;
    save();
  }, { signal });
  window.addEventListener('pageshow', () => {
    pageHidden = false;
    claim();
  }, { signal });
  document.addEventListener('visibilitychange', save, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !document.hidden && document.hasFocus()) {
      reached = true;
      save();
    }
  });
  observer.observe(marker);
  claim();
  const timer = setInterval(save, 2000);
  signal.addEventListener('abort', () => {
    clearInterval(timer);
    observer.disconnect();
    save();
  }, { once: true });
}

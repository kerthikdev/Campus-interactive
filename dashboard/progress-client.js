(() => {
  const data = document.getElementById('campus-data');
  const { owner, name, role, entries } = JSON.parse(data.textContent);
  data.remove();
  const records = new Map(entries);
  const saved = new Map(entries);
  const changes = 'BroadcastChannel' in window ? new BroadcastChannel('campus-practice') : null;
  const pending = new Map();
  const failed = new Set();
  const indicator = document.createElement('button');
  indicator.setAttribute('role','status');
  indicator.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:9999;padding:8px 13px;border:0;border-radius:20px;background:#193b36;color:white;font:600 12px system-ui';
  function status() {
    indicator.textContent = failed.size ? 'Progress unsaved · Retry' : pending.size ? 'Saving progress…' : '✓ Progress saved';
    indicator.disabled = !failed.size;
    indicator.style.background = failed.size ? '#983424' : '#193b36';
    indicator.hidden = false;
    if (!failed.size && !pending.size) setTimeout(() => {
      if (!failed.size && !pending.size) indicator.hidden = true;
    }, 1800);
  }
  indicator.hidden = true;
  document.addEventListener('DOMContentLoaded', () => document.body.append(indicator));
  async function save(key) {
    const value = records.get(key);
    if (pending.has(key)) return;
    pending.set(key,value);
    failed.delete(key);
    status();
    try {
      // Submit only labs changed in this tab, including explicit resets.
      let payload = {key,value};
      if (key.endsWith(':lab-progress')) {
        const before = JSON.parse(saved.get(key) || '{}');
        const after = JSON.parse(value);
        const changed = Object.entries(after).filter(([id,lab]) =>
          JSON.stringify(lab) !== JSON.stringify(before[id]));
        payload = {key, value:JSON.stringify(Object.fromEntries(changed)),
          removed:Object.keys(before).filter(id => !Object.hasOwn(after,id))};
      }
      const body = JSON.stringify(payload);
      const response = await fetch('/api/campus-progress', {
        method:'POST', headers:{'Content-Type':'application/json','X-Campus-Owner':owner},
        body, keepalive:new Blob([body]).size < 60000
      });
      if (response.status !== 204) throw Error();
      saved.set(key,value);
      if (key.startsWith('lx:')) changes?.postMessage('updated');
    } catch {
      failed.add(key);
    } finally {
      pending.delete(key);
      if (records.get(key) !== value) void save(key);
      status();
    }
  }
  indicator.onclick = () => [...failed].forEach(save);
  window.addEventListener('online', indicator.onclick);
  window.addEventListener('beforeunload', e => {
    if (failed.size || pending.size) { e.preventDefault(); e.returnValue = true; }
  });
  window.addEventListener('pageshow', e => {if(e.persisted) location.reload()});
  window.campusStorage = {
    name,
    role,
    async refresh() {
      if (pending.size || failed.size) return;
      try {
        const response = await fetch('/api/campus-progress', {cache:'no-store'});
        if (response.status === 401) return location.reload();
        if (!response.ok) return;
        const state = await response.json();
        if (state.owner !== owner) return location.reload();
        if (!pending.size && !failed.size) {
          saved.clear();
          state.entries.forEach(([key,value]) => saved.set(key,value));
          records.clear();
          state.entries.forEach(([key, value]) => records.set(key,value));
        }
      } catch { /* Keep the most recent saved snapshot until reconnect. */ }
    },
    getItem(key) { return records.get(key) ?? null; },
    setItem(key,value) {
      if (records.get(key) === value) return;
      records.set(key,value);
      void save(key);
    }
  };
})();
